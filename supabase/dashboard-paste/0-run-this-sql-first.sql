-- ─────────────────────────────────────────────────────────────────────────────
-- Claim verification + privilege lockdown
-- Run in: Supabase Dashboard → SQL Editor → New Query (safe to re-run)
-- ─────────────────────────────────────────────────────────────────────────────

-- ── 1. Claim verification tokens (service-role only: RLS on, no policies) ───
create table if not exists public.claim_verifications (
  id             uuid        primary key default gen_random_uuid(),
  restaurant_id  uuid        not null references public.restaurants(id) on delete cascade,
  user_id        uuid        not null references public.profiles(id) on delete cascade,
  email          text        not null,
  token_hash     text        not null unique,
  expires_at     timestamptz not null,
  used_at        timestamptz,
  created_at     timestamptz not null default now()
);

create index if not exists claim_verifications_user_idx
  on public.claim_verifications(user_id, created_at desc);

alter table public.claim_verifications enable row level security;
-- (intentionally no policies — only edge functions using the service role touch this)

alter table public.restaurants
  add column if not exists claim_email text;

-- Outreach bookkeeping for seeded restaurants (optional, used by the SQL seed scripts)
alter table public.restaurants
  add column if not exists source text;   -- e.g. 'seed', 'owner_submitted'


-- ── 2. Restaurants: clients may not change ownership/verification fields ────
create or replace function public.guard_restaurant_ownership()
returns trigger language plpgsql as $$
begin
  -- current_user is 'authenticated'/'anon' for direct client (PostgREST) calls,
  -- and 'service_role' / 'postgres' for edge functions and the SQL editor.
  if current_user in ('anon', 'authenticated') then
    if (TG_OP = 'INSERT') then
      -- A signed-in user may create a brand new listing they own, but can never
      -- self-award the verified badge or assign the listing to someone else.
      new.verified := false;
      if new.claimed_by is not null and new.claimed_by is distinct from auth.uid() then
        raise exception 'claimed_by must be the current user';
      end if;
      new.claimed := (new.claimed_by is not null);
    else
      if new.claimed       is distinct from old.claimed
      or new.claimed_by    is distinct from old.claimed_by
      or new.claimed_at    is distinct from old.claimed_at
      or new.verified      is distinct from old.verified
      or new.claim_email   is distinct from old.claim_email then
        raise exception 'Ownership and verification fields can only be changed by Restau-RANT.';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists restaurants_guard_ownership on public.restaurants;
create trigger restaurants_guard_ownership
  before insert or update on public.restaurants
  for each row execute procedure public.guard_restaurant_ownership();


-- ── 3. Profiles: clients may not grant themselves pro / verified / points ────
create or replace function public.guard_profile_privileges()
returns trigger language plpgsql as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.pro                    is distinct from old.pro
    or new.verified               is distinct from old.verified
    or new.points                 is distinct from old.points
    or new.account_type           is distinct from old.account_type
    or new.stripe_customer_id     is distinct from old.stripe_customer_id
    or new.stripe_subscription_id is distinct from old.stripe_subscription_id then
      raise exception 'That profile field can only be changed by Restau-RANT.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_privileges on public.profiles;
create trigger profiles_guard_privileges
  before update on public.profiles
  for each row execute procedure public.guard_profile_privileges();
-- Note: increment_points() is SECURITY DEFINER (runs as its owner), so it is
-- unaffected by this guard.


-- ── 4. Notify owners when a claim completes (used by verify-claim function) ─
-- notifications rows are inserted by the service role; no client insert policy needed.
