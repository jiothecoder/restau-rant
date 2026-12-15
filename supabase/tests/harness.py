# Throwaway-Postgres harness for the Supabase migrations (exec'd by the tests).
# Setup:  pip install pgserver psycopg2-binary      Run:  python3 supabase/tests/run.py
# Mocks only what Supabase provides (auth.users, auth.uid(), roles, storage); everything
# else is the repo's real schema.sql + migrations.
import os, shutil, sys, tempfile, pgserver, psycopg2

SUPA = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
DATA = os.path.join(tempfile.gettempdir(), 'restaurant_pgtest')
shutil.rmtree(DATA, ignore_errors=True)

srv = pgserver.get_server(DATA, cleanup_mode='delete')
c = psycopg2.connect(srv.get_uri()); c.autocommit = True; cur = c.cursor()
cur.execute("""
do $$ begin
 create role anon nologin; create role authenticated nologin; create role service_role nologin;
exception when duplicate_object then null; end $$;
create schema if not exists auth;
create schema if not exists storage;
create table if not exists storage.buckets(id text primary key, name text, public boolean);
create table if not exists storage.objects(id uuid default gen_random_uuid(), bucket_id text, name text, owner uuid);
create or replace function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;
alter table storage.objects enable row level security;
create table if not exists auth.users(id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
""")
cur.execute(open(SUPA + '/schema.sql').read().replace('create extension if not exists "uuid-ossp";', ''))
print('schema.sql OK')
