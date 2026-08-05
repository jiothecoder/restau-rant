-- ─────────────────────────────────────────────────────────────────────────────
-- Restau-RANT — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ─────────────────────────────────────────────────────────────────────────────


-- ── Extensions ────────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";


-- ── Profiles ──────────────────────────────────────────────────────────────────
-- Extends Supabase auth.users. Created automatically on signup via trigger.

create table public.profiles (
  id            uuid        primary key references auth.users(id) on delete cascade,
  username      text        unique not null,
  bio           text,
  avatar_url    text,
  banner_url    text,
  verified      boolean     not null default false,  -- RANTER SMS verified
  points        integer     not null default 0,
  account_type              text        not null default 'consumer'
                                        check (account_type in ('consumer', 'business')),
  pro                       boolean     not null default false,
  stripe_customer_id        text        unique,
  stripe_subscription_id    text        unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-create profile on auth.users insert
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, account_type)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'account_type', 'consumer')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();


-- ── Restaurants ───────────────────────────────────────────────────────────────

create table public.restaurants (
  id                  uuid        primary key default gen_random_uuid(),
  name                text        not null,
  slug                text        unique not null,
  cuisine             text,
  neighborhood        text,
  city                text        not null default 'Minneapolis',
  state               text        not null default 'MN',
  address             text,
  phone               text,
  website             text,
  hours               jsonb,      -- { mon: "...", tue: "...", ... }
  price_range         integer     check (price_range between 1 and 4),
  cover_image         text,
  images              text[]      default '{}',
  tags                text[]      default '{}',
  claimed             boolean     not null default false,
  verified            boolean     not null default false,
  claimed_by          uuid        references public.profiles(id) on delete set null,
  claimed_at          timestamptz,
  kitchen_description text,
  kitchen_photos      text[]      default '{}',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger restaurants_updated_at
  before update on public.restaurants
  for each row execute procedure public.handle_updated_at();

-- Indexes
create index restaurants_slug_idx     on public.restaurants(slug);
create index restaurants_city_idx     on public.restaurants(city);
create index restaurants_claimed_idx  on public.restaurants(claimed);
create index restaurants_claimed_by_idx on public.restaurants(claimed_by);


-- ── Reviews ───────────────────────────────────────────────────────────────────

create table public.reviews (
  id              uuid        primary key default gen_random_uuid(),
  restaurant_id   uuid        not null references public.restaurants(id) on delete cascade,
  user_id         uuid        not null references public.profiles(id) on delete cascade,
  rating          integer     not null check (rating between 1 and 5),
  title           text        not null,
  body            text        not null,
  photos          text[]      default '{}',
  food_rating     integer     check (food_rating between 1 and 5),
  service_rating  integer     check (service_rating between 1 and 5),
  ambiance_rating integer     check (ambiance_rating between 1 and 5),
  value_rating    integer     check (value_rating between 1 and 5),
  helpful_count   integer     not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- One review per user per restaurant
  unique (restaurant_id, user_id)
);

create trigger reviews_updated_at
  before update on public.reviews
  for each row execute procedure public.handle_updated_at();

create index reviews_restaurant_idx on public.reviews(restaurant_id);
create index reviews_user_idx       on public.reviews(user_id);
create index reviews_created_idx    on public.reviews(created_at desc);


-- ── Review Helpful Votes ──────────────────────────────────────────────────────

create table public.review_helpful (
  review_id   uuid not null references public.reviews(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (review_id, user_id)
);

-- Keep helpful_count in sync
create or replace function public.update_helpful_count()
returns trigger language plpgsql as $$
begin
  if (TG_OP = 'INSERT') then
    update public.reviews set helpful_count = helpful_count + 1 where id = new.review_id;
  elsif (TG_OP = 'DELETE') then
    update public.reviews set helpful_count = helpful_count - 1 where id = old.review_id;
  end if;
  return null;
end;
$$;

create trigger review_helpful_count
  after insert or delete on public.review_helpful
  for each row execute procedure public.update_helpful_count();


-- ── Review Responses (business owners) ───────────────────────────────────────

create table public.review_responses (
  id          uuid        primary key default gen_random_uuid(),
  review_id   uuid        not null unique references public.reviews(id) on delete cascade,
  user_id     uuid        not null references public.profiles(id) on delete cascade,
  body        text        not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger review_responses_updated_at
  before update on public.review_responses
  for each row execute procedure public.handle_updated_at();


-- ── Restaurant Views (for dashboard analytics) ────────────────────────────────

create table public.restaurant_views (
  id            uuid        primary key default gen_random_uuid(),
  restaurant_id uuid        not null references public.restaurants(id) on delete cascade,
  viewed_at     timestamptz not null default now(),
  viewer_city   text
);

create index restaurant_views_restaurant_idx on public.restaurant_views(restaurant_id);
create index restaurant_views_date_idx       on public.restaurant_views(viewed_at desc);


-- ── Waitlist ──────────────────────────────────────────────────────────────────

create table public.waitlist (
  id          uuid        primary key default gen_random_uuid(),
  email       text        not null unique,
  type        text        not null check (type in ('foodie', 'restaurant')),
  created_at  timestamptz not null default now()
);


-- ── Notifications ─────────────────────────────────────────────────────────────

create table public.notifications (
  id          uuid        primary key default gen_random_uuid(),
  user_id     uuid        not null references public.profiles(id) on delete cascade,
  type        text        not null,
  -- Types: 'review_helpful' | 'review_response' | 'new_review' | 'listing_claimed' | 'listing_verified'
  title       text        not null,
  body        text,
  link        text,
  read        boolean     not null default false,
  created_at  timestamptz not null default now()
);

create index notifications_user_idx on public.notifications(user_id, created_at desc);


-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security (RLS)
-- ─────────────────────────────────────────────────────────────────────────────

alter table public.profiles          enable row level security;
alter table public.restaurants       enable row level security;
alter table public.reviews           enable row level security;
alter table public.review_helpful    enable row level security;
alter table public.review_responses  enable row level security;
alter table public.restaurant_views  enable row level security;
alter table public.waitlist          enable row level security;
alter table public.notifications     enable row level security;


-- ── Profiles policies ─────────────────────────────────────────────────────────

-- Anyone can read profiles
create policy "Profiles are publicly readable"
  on public.profiles for select using (true);

-- Users can update their own profile
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);


-- ── Restaurants policies ──────────────────────────────────────────────────────

-- Anyone can read restaurants
create policy "Restaurants are publicly readable"
  on public.restaurants for select using (true);

-- Authenticated users can insert restaurants
create policy "Authenticated users can add restaurants"
  on public.restaurants for insert
  with check (auth.uid() is not null);

-- Only the claiming owner can update their restaurant
create policy "Owners can update their restaurant"
  on public.restaurants for update
  using (auth.uid() = claimed_by);


-- ── Reviews policies ──────────────────────────────────────────────────────────

-- Anyone can read reviews
create policy "Reviews are publicly readable"
  on public.reviews for select using (true);

-- Authenticated users can write reviews
create policy "Authenticated users can write reviews"
  on public.reviews for insert
  with check (auth.uid() = user_id);

-- Users can update their own reviews
create policy "Users can update own reviews"
  on public.reviews for update
  using (auth.uid() = user_id);

-- Users can delete their own reviews
create policy "Users can delete own reviews"
  on public.reviews for delete
  using (auth.uid() = user_id);


-- ── Review helpful policies ───────────────────────────────────────────────────

create policy "Anyone can see helpful votes"
  on public.review_helpful for select using (true);

create policy "Authenticated users can mark helpful"
  on public.review_helpful for insert
  with check (auth.uid() = user_id);

create policy "Users can remove own helpful vote"
  on public.review_helpful for delete
  using (auth.uid() = user_id);


-- ── Review responses policies ─────────────────────────────────────────────────

create policy "Responses are publicly readable"
  on public.review_responses for select using (true);

-- Only restaurant owners can respond
create policy "Restaurant owners can respond to reviews"
  on public.review_responses for insert
  with check (
    auth.uid() = user_id and
    exists (
      select 1 from public.restaurants r
      join public.reviews rv on rv.id = review_id
      where r.id = rv.restaurant_id
      and r.claimed_by = auth.uid()
    )
  );

create policy "Restaurant owners can update own responses"
  on public.review_responses for update
  using (auth.uid() = user_id);


-- ── Restaurant views policies ─────────────────────────────────────────────────

create policy "Anyone can read view counts"
  on public.restaurant_views for select using (true);

create policy "Anyone can log a view"
  on public.restaurant_views for insert with check (true);


-- ── Waitlist policies ─────────────────────────────────────────────────────────

create policy "Anyone can join waitlist"
  on public.waitlist for insert with check (true);


-- ── Notifications policies ────────────────────────────────────────────────────

create policy "Users can read own notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Users can mark own notifications read"
  on public.notifications for update
  using (auth.uid() = user_id);


-- ─────────────────────────────────────────────────────────────────────────────
-- Storage Buckets
-- ─────────────────────────────────────────────────────────────────────────────
-- Run these separately in Supabase Storage settings or via the API:
--
-- 1. Create bucket: "avatars"       — public: true
-- 2. Create bucket: "banners"       — public: true
-- 3. Create bucket: "review-photos" — public: true
-- 4. Create bucket: "kitchen-photos"— public: true
--
-- Storage policies (run after creating buckets):

insert into storage.buckets (id, name, public) values
  ('avatars',        'avatars',        true),
  ('banners',        'banners',        true),
  ('review-photos',  'review-photos',  true),
  ('kitchen-photos', 'kitchen-photos', true)
on conflict do nothing;

create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload their own avatar"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Banner images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'banners');

create policy "Users can upload their own banner"
  on storage.objects for insert
  with check (bucket_id = 'banners' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Review photos are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'review-photos');

create policy "Authenticated users can upload review photos"
  on storage.objects for insert
  with check (bucket_id = 'review-photos' and auth.uid() is not null);

create policy "Kitchen photos are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'kitchen-photos');

create policy "Restaurant owners can upload kitchen photos"
  on storage.objects for insert
  with check (bucket_id = 'kitchen-photos' and auth.uid() is not null);


-- ─────────────────────────────────────────────────────────────────────────────
-- RPC Functions
-- ─────────────────────────────────────────────────────────────────────────────

-- increment_points: safely add (or subtract) points for a user profile
-- Usage: select increment_points('user-uuid', 10);
create or replace function public.increment_points(user_id uuid, amount integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.profiles
  set points = greatest(0, points + amount)
  where id = user_id;
end;
$$;