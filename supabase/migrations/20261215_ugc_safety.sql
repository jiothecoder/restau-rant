-- Restau-RANT: App Store user-generated-content safety (Apple guideline 1.2 + 5.1.1(v))
--   * content_reports      : users flag reviews/users; reviewed by admin in the dashboard
--   * user_blocks          : users hide other users' content
--   * blocked_terms        : objectionable-content filter enforced on reviews
--   * delete_my_account()  : in-app account deletion
-- Safe to re-run.

-- ── 1. Reports ───────────────────────────────────────────────────────────────
create table if not exists public.content_reports (
  id               uuid primary key default gen_random_uuid(),
  reporter_id      uuid not null references auth.users(id) on delete cascade,
  review_id        uuid references public.reviews(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  reason           text not null check (reason in
                     ('spam','harassment','hate','sexual','violence','false_info','other')),
  details          text check (char_length(details) <= 1000),
  status           text not null default 'open' check (status in ('open','actioned','dismissed')),
  created_at       timestamptz not null default now(),
  check (review_id is not null or reported_user_id is not null),
  check (reported_user_id is distinct from reporter_id)
);
create unique index if not exists content_reports_once_per_review
  on public.content_reports (reporter_id, review_id) where review_id is not null;
create index if not exists content_reports_open_idx
  on public.content_reports (created_at desc) where status = 'open';

alter table public.content_reports enable row level security;

drop policy if exists "Users can file reports" on public.content_reports;
create policy "Users can file reports" on public.content_reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');

drop policy if exists "Users can read own reports" on public.content_reports;
create policy "Users can read own reports" on public.content_reports
  for select to authenticated using (reporter_id = auth.uid());

-- ── 2. Blocks ────────────────────────────────────────────────────────────────
create table if not exists public.user_blocks (
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.user_blocks enable row level security;

drop policy if exists "Users read own blocks" on public.user_blocks;
create policy "Users read own blocks" on public.user_blocks
  for select to authenticated using (blocker_id = auth.uid());
drop policy if exists "Users create own blocks" on public.user_blocks;
create policy "Users create own blocks" on public.user_blocks
  for insert to authenticated with check (blocker_id = auth.uid());
drop policy if exists "Users remove own blocks" on public.user_blocks;
create policy "Users remove own blocks" on public.user_blocks
  for delete to authenticated using (blocker_id = auth.uid());

-- ── 3. Objectionable-content filter ──────────────────────────────────────────
-- Managed in the Supabase dashboard (Table editor > blocked_terms). Matches whole
-- words / phrases, case-insensitive. No client policies: clients cannot read it.
create table if not exists public.blocked_terms (term text primary key);
alter table public.blocked_terms enable row level security;

insert into public.blocked_terms (term) values
  ('kill yourself'), ('kys'), ('go die')
on conflict do nothing;

create or replace function public.reviews_content_filter()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (
    select 1 from public.blocked_terms t
    where (coalesce(new.title,'') || ' ' || coalesce(new.body,''))
          ~* ('\m' || regexp_replace(t.term, '([.^$*+?()\[\]{}|\\])', '\\\1', 'g') || '\M')
  ) then
    raise exception 'content_not_allowed: your rant contains language that is not allowed on Restau-RANT.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists reviews_content_filter on public.reviews;
create trigger reviews_content_filter
  before insert or update of title, body on public.reviews
  for each row execute procedure public.reviews_content_filter();

-- ── 4. Account deletion ──────────────────────────────────────────────────────
-- Deleting auth.users cascades to profiles, reviews, helpful votes, responses,
-- notifications, reports and blocks. Restaurants the user owned are released.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
declare
  uid uuid := auth.uid();
  sub text;
begin
  if uid is null then
    raise exception 'not_authenticated';
  end if;

  select stripe_subscription_id into sub from public.profiles where id = uid;
  if sub is not null then
    raise exception 'cancel_subscription_first';
  end if;

  update public.restaurants
     set claimed = false, claimed_by = null, claimed_at = null,
         claim_email = null, verified = false
   where claimed_by = uid;

  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
