-- ─────────────────────────────────────────────────────────────────────────────
-- Points + ranter tiers
-- Run in: Supabase Dashboard → SQL Editor → New Query (safe to re-run)
--
-- Points (all awarded server-side; clients can never write them):
--   Review body 20+ chars .......... 10      100+ chars ... 15      500+ chars ... 30
--   Photo ......................... +5 each (max 3 per review)
--   All four sub-ratings filled ... +5
--   First rant at a restaurant with no reviews yet ... +15
--   First rant in a neighborhood you haven't reviewed ... +10
--   Helpful vote from another user ... +2 each (max 10 votes = 20 per review)
--   Verified phone (once) ... +25     Avatar + bio set (once) ... +10
--   Anti-abuse: a user's 6th+ review inside any 24 hours earns 0 points.
--   Editing a review re-scores it (no farming). Deleting a review refunds it.
--
-- Tiers live in src/lib/tiers.js:
--   Mumbler 0 · Yapper 250 · Blabber 1,000 · Jabber Jaw 3,000 · RANTER 8,000 + 100 reviews
-- ─────────────────────────────────────────────────────────────────────────────


-- ── 0. Close a privilege hole ────────────────────────────────────────────────
-- increment_points() is SECURITY DEFINER and Supabase grants execute on public
-- functions to every signed-in user, so anyone could call
--   supabase.rpc('increment_points', { user_id: <me>, amount: 1000000 })
-- Nothing in the app calls it, so lock it to the service role / SQL editor.
do $$
begin
  revoke all on function public.increment_points(uuid, integer) from public, anon, authenticated;
exception when undefined_function then
  null;  -- function was never created; nothing to lock
end $$;


-- ── 1. Profile columns ───────────────────────────────────────────────────────
alter table public.profiles
  add column if not exists review_count            integer not null default 0,
  add column if not exists points_verified_awarded boolean not null default false,
  add column if not exists points_profile_awarded  boolean not null default false;

-- Extend the existing guard so clients can't touch the new columns either.
create or replace function public.guard_profile_privileges()
returns trigger language plpgsql as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.pro                      is distinct from old.pro
    or new.verified                 is distinct from old.verified
    or new.points                   is distinct from old.points
    or new.review_count             is distinct from old.review_count
    or new.points_verified_awarded  is distinct from old.points_verified_awarded
    or new.points_profile_awarded   is distinct from old.points_profile_awarded
    or new.account_type             is distinct from old.account_type
    or new.stripe_customer_id       is distinct from old.stripe_customer_id
    or new.stripe_subscription_id   is distinct from old.stripe_subscription_id then
      raise exception 'That profile field can only be changed by Restau-RANT.';
    end if;
  end if;
  return new;
end;
$$;


-- ── 2. Per-review points ledger (read-only for clients) ──────────────────────
create table if not exists public.review_points (
  review_id       uuid        primary key references public.reviews(id) on delete cascade,
  user_id         uuid        not null references public.profiles(id) on delete cascade,
  capped          boolean     not null default false,
  content_pts     integer     not null default 0,
  photo_pts       integer     not null default 0,
  rating_pts      integer     not null default 0,
  first_rant_pts  integer     not null default 0,
  explorer_pts    integer     not null default 0,
  helpful_pts     integer     not null default 0,
  total_pts       integer     generated always as
                    (content_pts + photo_pts + rating_pts + first_rant_pts + explorer_pts + helpful_pts) stored,
  created_at      timestamptz not null default now()
);

create index if not exists review_points_user_idx on public.review_points(user_id);

alter table public.review_points enable row level security;

drop policy if exists "Users can read own review points" on public.review_points;
create policy "Users can read own review points"
  on public.review_points for select using (auth.uid() = user_id);
-- No insert/update/delete policies: only the trigger functions below write here.


-- ── 3. Functions ─────────────────────────────────────────────────────────────

-- Pure scoring for the parts of a review that depend on its content.
create or replace function public.score_review_content(
  p_body text, p_photos text[],
  p_food integer, p_service integer, p_ambiance integer, p_value integer,
  out content_pts integer, out photo_pts integer, out rating_pts integer)
language plpgsql immutable as $$
declare
  len integer := char_length(btrim(coalesce(p_body, '')));
begin
  content_pts := case when len >= 500 then 30
                      when len >= 100 then 15
                      when len >= 20  then 10
                      else 0 end;
  if content_pts = 0 then          -- too short to count: nothing else counts either
    photo_pts := 0; rating_pts := 0;
    return;
  end if;
  photo_pts  := 5 * least(coalesce(cardinality(p_photos), 0), 3);
  rating_pts := case when p_food is not null and p_service is not null
                      and p_ambiance is not null and p_value is not null
                     then 5 else 0 end;
end;
$$;

-- Add/subtract points on a profile. Internal only (see revoke below).
create or replace function public.apply_points_delta(p_user uuid, p_delta integer)
returns void language sql security definer set search_path = public as $$
  update public.profiles set points = greatest(points + p_delta, 0) where id = p_user;
$$;

revoke all on function public.apply_points_delta(uuid, integer) from public, anon, authenticated;

-- New review: score it, record the ledger row, bump the profile.
create or replace function public.reviews_award_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  is_capped boolean;
  c integer; p integer; r integer;
  fr integer := 0;
  ex integer := 0;
  hood text;
  v_total integer;
begin
  select count(*) >= 5 into is_capped
    from public.reviews
   where user_id = new.user_id and id <> new.id
     and created_at > now() - interval '24 hours';

  select s.content_pts, s.photo_pts, s.rating_pts into c, p, r
    from public.score_review_content(new.body, new.photos, new.food_rating,
           new.service_rating, new.ambiance_rating, new.value_rating) s;

  if is_capped then c := 0; p := 0; r := 0; end if;

  if c > 0 then
    if not exists (select 1 from public.reviews
                    where restaurant_id = new.restaurant_id and id <> new.id) then
      fr := 15;
    end if;

    select neighborhood into hood from public.restaurants where id = new.restaurant_id;
    if coalesce(hood, '') <> ''
       and not exists (select 1
                         from public.reviews rv
                         join public.restaurants x on x.id = rv.restaurant_id
                        where rv.user_id = new.user_id and rv.id <> new.id
                          and x.neighborhood = hood) then
      ex := 10;
    end if;
  end if;

  insert into public.review_points
    (review_id, user_id, capped, content_pts, photo_pts, rating_pts, first_rant_pts, explorer_pts)
  values
    (new.id, new.user_id, is_capped, c, p, r, fr, ex)
  returning total_pts into v_total;

  update public.profiles
     set review_count = review_count + 1,
         points       = points + v_total
   where id = new.user_id;

  return null;
end;
$$;

-- Review edited: re-score content/photos/ratings; bonuses survive unless the
-- review is cut below the 20-character minimum.
create or replace function public.reviews_rescore_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rp public.review_points%rowtype;
  c integer; p integer; r integer;
  v_new_total integer;
begin
  select * into rp from public.review_points where review_id = new.id;
  if not found or rp.capped then return null; end if;

  select s.content_pts, s.photo_pts, s.rating_pts into c, p, r
    from public.score_review_content(new.body, new.photos, new.food_rating,
           new.service_rating, new.ambiance_rating, new.value_rating) s;

  update public.review_points
     set content_pts    = c,
         photo_pts      = p,
         rating_pts     = r,
         first_rant_pts = case when c = 0 then 0 else first_rant_pts end,
         explorer_pts   = case when c = 0 then 0 else explorer_pts   end
   where review_id = new.id
  returning total_pts into v_new_total;

  if v_new_total <> rp.total_pts then
    perform public.apply_points_delta(new.user_id, v_new_total - rp.total_pts);
  end if;
  return null;
end;
$$;

-- Review deleted: keep the review count honest.
create or replace function public.reviews_after_delete()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set review_count = greatest(review_count - 1, 0) where id = old.user_id;
  return null;
end;
$$;

-- Ledger row removed (review deleted): refund whatever it was worth.
create or replace function public.review_points_refund()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.apply_points_delta(old.user_id, -old.total_pts);
  return null;
end;
$$;

-- Helpful votes: +2 each from other users, 10 votes (20 pts) max per review.
create or replace function public.review_helpful_points()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  rid uuid;
  author uuid;
  n integer;
  new_pts integer;
  old_pts integer;
begin
  if TG_OP = 'DELETE' then rid := old.review_id; else rid := new.review_id; end if;

  select user_id into author from public.reviews where id = rid;
  if author is null then return null; end if;   -- review itself is being deleted

  select count(*) into n from public.review_helpful where review_id = rid and user_id <> author;
  new_pts := 2 * least(n, 10);

  select helpful_pts into old_pts from public.review_points where review_id = rid;
  if old_pts is null or old_pts = new_pts then return null; end if;

  update public.review_points set helpful_pts = new_pts where review_id = rid;
  perform public.apply_points_delta(author, new_pts - old_pts);
  return null;
end;
$$;

-- One-time profile milestones (BEFORE UPDATE so we can set NEW directly).
create or replace function public.profile_milestone_points()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.verified and not old.verified and not old.points_verified_awarded then
    new.points := new.points + 25;
    new.points_verified_awarded := true;
  end if;

  if not old.points_profile_awarded
     and coalesce(btrim(new.avatar_url), '') <> ''
     and coalesce(btrim(new.bio), '') <> '' then
    new.points := new.points + 10;
    new.points_profile_awarded := true;
  end if;

  return new;
end;
$$;


-- ── 4. Triggers ──────────────────────────────────────────────────────────────
drop trigger if exists reviews_award_points on public.reviews;
create trigger reviews_award_points
  after insert on public.reviews
  for each row execute procedure public.reviews_award_points();

drop trigger if exists reviews_rescore_points on public.reviews;
create trigger reviews_rescore_points
  after update of body, photos, food_rating, service_rating, ambiance_rating, value_rating
  on public.reviews
  for each row execute procedure public.reviews_rescore_points();

drop trigger if exists reviews_count_on_delete on public.reviews;
create trigger reviews_count_on_delete
  after delete on public.reviews
  for each row execute procedure public.reviews_after_delete();

drop trigger if exists review_points_refund_trg on public.review_points;
create trigger review_points_refund_trg
  after delete on public.review_points
  for each row execute procedure public.review_points_refund();

drop trigger if exists review_helpful_points_trg on public.review_helpful;
create trigger review_helpful_points_trg
  after insert or delete on public.review_helpful
  for each row execute procedure public.review_helpful_points();

-- Name sorts after profiles_guard_privileges, so the guard sees the client's
-- original values before this trigger adds the milestone points.
drop trigger if exists profiles_milestone_points on public.profiles;
create trigger profiles_milestone_points
  before update on public.profiles
  for each row execute procedure public.profile_milestone_points();


-- ── 5. Backfill existing reviews and profiles ────────────────────────────────
-- Recomputes every profile's points from scratch. This REPLACES any points
-- that were set by hand (for example on preview/test accounts).

insert into public.review_points (review_id, user_id, content_pts, photo_pts, rating_pts)
select r.id, r.user_id, s.content_pts, s.photo_pts, s.rating_pts
  from public.reviews r
 cross join lateral public.score_review_content(
        r.body, r.photos, r.food_rating, r.service_rating, r.ambiance_rating, r.value_rating) s
on conflict (review_id) do nothing;

-- First rant at each restaurant (earliest review there, if it counted)
update public.review_points rp
   set first_rant_pts = 15
  from (select distinct on (restaurant_id) id
          from public.reviews
         order by restaurant_id, created_at, id) f
 where rp.review_id = f.id and rp.content_pts > 0;

-- First rant in each neighborhood, per user
update public.review_points rp
   set explorer_pts = 10
  from (select distinct on (r.user_id, x.neighborhood) r.id
          from public.reviews r
          join public.restaurants x on x.id = r.restaurant_id
         where coalesce(x.neighborhood, '') <> ''
         order by r.user_id, x.neighborhood, r.created_at, r.id) e
 where rp.review_id = e.id and rp.content_pts > 0;

-- Helpful votes from other users
update public.review_points rp
   set helpful_pts = 2 * least(h.n, 10)
  from (select h.review_id, count(*) as n
          from public.review_helpful h
          join public.reviews r on r.id = h.review_id
         where h.user_id <> r.user_id
         group by h.review_id) h
 where rp.review_id = h.review_id;

-- Profiles: counts, milestone flags, and total points
alter table public.profiles disable trigger profiles_milestone_points;

update public.profiles p
   set review_count            = (select count(*) from public.reviews r where r.user_id = p.id),
       points_verified_awarded = p.verified,
       points_profile_awarded  = (coalesce(btrim(p.avatar_url), '') <> '' and coalesce(btrim(p.bio), '') <> ''),
       points = coalesce((select sum(rp.total_pts) from public.review_points rp where rp.user_id = p.id), 0)
                + case when p.verified then 25 else 0 end
                + case when coalesce(btrim(p.avatar_url), '') <> '' and coalesce(btrim(p.bio), '') <> ''
                       then 10 else 0 end;

alter table public.profiles enable trigger profiles_milestone_points;


-- ─────────────────────────────────────────────────────────────────────────────
-- Check:
--   select username, points, review_count from public.profiles order by points desc limit 20;
--   select * from public.review_points order by created_at desc limit 20;
-- ─────────────────────────────────────────────────────────────────────────────
