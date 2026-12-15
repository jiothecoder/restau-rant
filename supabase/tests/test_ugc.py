import os, uuid
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'harness.py')).read())
ROOT = SUPA + '/migrations/'
for f in ['20260930_claim_verification_and_lockdown.sql', '20261212_points_and_tiers.sql']:
    cur.execute(open(ROOT + f).read())
ugc = open(ROOT + '20261215_ugc_safety.sql').read()
cur.execute(ugc); cur.execute(ugc); print('ugc migration applied twice (idempotent)')
c.autocommit = False

def one(q, a=()):
    cur.execute(q, a); r = cur.fetchone(); return r[0] if r else None
fails = []
def check(n, g, e):
    ok = g == e; print(('PASS' if ok else 'FAIL'), n, '' if ok else f'got {g!r} exp {e!r}')
    if not ok: fails.append(n)
def user(i):
    u = str(uuid.uuid4())
    cur.execute("insert into auth.users(id,email,raw_user_meta_data) values (%s,%s,%s)", (u, f'u{i}@x.com', '{"username":"user%d"}' % i)); return u
def as_(u):
    cur.execute("reset role"); cur.execute("select set_config('request.jwt.claim.sub',%s,false)", (u,)); cur.execute("set role authenticated")
def err(sql, a=()):
    cur.execute("savepoint s")
    try: cur.execute(sql, a); cur.execute("release savepoint s"); return None
    except Exception as e: cur.execute("rollback to savepoint s"); return str(e)

A, B, O = user(1), user(2), user(3)
R  = one("insert into public.restaurants(name,slug,neighborhood) values ('R','r','NE') returning id")
R2 = one("insert into public.restaurants(name,slug,neighborhood,claimed_by,claimed,verified) values ('R2','r2','NE',%s,true,true) returning id", (O,))

cur.execute("reset role")
e = err("insert into public.reviews(restaurant_id,user_id,rating,title,body) values (%s,%s,5,'t','you should KYS now')", (R, A))
check("filter blocks term (case-insensitive)", bool(e and 'content_not_allowed' in e), True)
check("filter ignores substrings", err("insert into public.reviews(restaurant_id,user_id,rating,title,body) values (%s,%s,5,'t','the skyscraper view was great')", (R, A)), None)
rid = one("select id from public.reviews where user_id=%s", (A,))
e = err("update public.reviews set body='go die' where id=%s", (rid,))
check("filter blocks edits", bool(e and 'content_not_allowed' in e), True)

as_(B)
ins = "insert into public.content_reports(reporter_id,review_id,reported_user_id,reason) values (%s,%s,%s,'spam')"
check("report ok", err(ins, (B, rid, A)), None)
check("duplicate report denied", bool(err(ins, (B, rid, A))), True)
check("report as someone else denied", bool(err(ins, (A, rid, B))), True)
check("self report denied", bool(err("insert into public.content_reports(reporter_id,reported_user_id,reason) values (%s,%s,'spam')", (B, B))), True)
check("cannot pre-set status", bool(err("insert into public.content_reports(reporter_id,reported_user_id,reason,status) values (%s,%s,'hate','dismissed')", (B, O))), True)
check("reporter reads own", one("select count(*) from public.content_reports"), 1)
as_(A)
check("others cannot read reports", one("select count(*) from public.content_reports"), 0)
check("cannot update reports", one("with u as (update public.content_reports set status='dismissed' returning 1) select count(*) from u"), 0)

as_(B)
check("block ok", err("insert into public.user_blocks(blocker_id,blocked_id) values (%s,%s)", (B, A)), None)
check("block as other denied", bool(err("insert into public.user_blocks(blocker_id,blocked_id) values (%s,%s)", (A, O))), True)
check("self block denied", bool(err("insert into public.user_blocks(blocker_id,blocked_id) values (%s,%s)", (B, B))), True)
check("sees own blocks", one("select count(*) from public.user_blocks"), 1)
as_(A)
check("blocked user cannot see block", one("select count(*) from public.user_blocks"), 0)
as_(B)
check("unblock ok", one("with d as (delete from public.user_blocks where blocker_id=%s returning 1) select count(*) from d", (B,)), 1)
check("blocked_terms hidden from clients", one("select count(*) from public.blocked_terms"), 0)

cur.execute("reset role"); cur.execute("set role anon")
check("anon denied delete_my_account", bool(err("select public.delete_my_account()")), True)
cur.execute("reset role"); cur.execute("update public.profiles set stripe_subscription_id='sub_1' where id=%s", (O,))
as_(O)
e = err("select public.delete_my_account()")
check("deletion blocked while subscribed", bool(e and 'cancel_subscription_first' in e), True)
cur.execute("reset role"); cur.execute("update public.profiles set stripe_subscription_id=null where id=%s", (O,))
as_(O)
check("owner deletes account", err("select public.delete_my_account()"), None)
cur.execute("reset role")
check("auth user gone", one("select count(*) from auth.users where id=%s", (O,)), 0)
check("profile gone", one("select count(*) from public.profiles where id=%s", (O,)), 0)
cur.execute("select claimed, claimed_by is null, verified from public.restaurants where id=%s", (R2,))
check("owned restaurant released", cur.fetchone(), (False, True, False))
as_(A)
check("reviewer deletes account", err("select public.delete_my_account()"), None)
cur.execute("reset role")
check("their reviews gone", one("select count(*) from public.reviews where user_id=%s", (A,)), 0)
check("reports about them gone", one("select count(*) from public.content_reports where reported_user_id=%s", (A,)), 0)
check("other users untouched", one("select count(*) from public.profiles where id=%s", (B,)), 1)
print('FAILS:', fails or 'none')
raise SystemExit(1 if fails else 0)
