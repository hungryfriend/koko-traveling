-- Local standalone test bootstrap. NOT a production migration.
-- Run as `supabase_admin` (superuser in the Supabase Postgres image).
--
-- Used by scripts/db/local-test.sh only when the full `supabase start` stack
-- cannot run (for example under the Kiri container runtime). The Supabase
-- Postgres image already provides roles (anon, authenticated, service_role),
-- the auth.users table and auth.uid(), but hosted Supabase also provides
-- auth.jwt() and the Storage API tables created by the storage service.
-- This file mirrors the minimum of those objects so the reviewed migrations
-- and RLS tests can run against a real Postgres 17 database. The storage stub
-- tables are owned by `postgres` so migrations run as `postgres` can create
-- policies on them, as they do against hosted Supabase.

-- auth.jwt() equivalent: reads the same request.jwt.claims setting as Supabase.
create or replace function auth.jwt()
returns jsonb
language sql
stable
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb, '{}'::jsonb);
$$;

grant execute on function auth.jwt() to anon, authenticated, service_role;

-- Storage API stub: only the columns used by Koko policies.
drop schema if exists storage cascade;
create schema storage authorization postgres;

set role postgres;

create table storage.buckets (
  id text primary key,
  name text not null,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[],
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table storage.objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets (id),
  name text,
  owner uuid,
  metadata jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Hosted Supabase Storage enables RLS on storage.objects by default.
alter table storage.objects enable row level security;

grant usage on schema storage to anon, authenticated, service_role;
grant all on storage.buckets to service_role;
grant all on storage.objects to anon, authenticated, service_role;

reset role;
