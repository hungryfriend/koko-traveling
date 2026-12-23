-- 1. Private owner allowlist and authorization helpers.
--
-- The owner's Supabase Auth user UUID is intentionally NOT seeded here.
-- After the owner account exists, a site owner inserts the UUID manually:
--   insert into app_private.admin_users (user_id) values ('<owner-auth-user-uuid>');
-- Never allow self-enrolment through the API.

create schema if not exists app_private;

revoke all on schema app_private from public;
revoke all on schema app_private from anon, authenticated;
grant usage on schema app_private to service_role;

create table app_private.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now()
);

comment on table app_private.admin_users is
  'Single-owner allowlist for Koko Traveling. Rows are added manually after the auth user exists; no API path can insert here.';

alter table app_private.admin_users enable row level security;

-- No RLS policies: only the security-definer helpers below and service_role
-- can read this table. Direct table access is revoked from API roles.
revoke all on table app_private.admin_users from public, anon, authenticated;
grant all on table app_private.admin_users to service_role;

-- True only for the allowlisted owner. AAL1 is enough for read-only access.
create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from app_private.admin_users a
    where a.user_id = auth.uid()
  );
$$;

-- True only for the allowlisted owner with a second factor verified (TOTP -> aal2).
-- Supabase Auth puts `aal` at the top level of the JWT (auth.jwt() ->> 'aal').
create or replace function public.is_site_admin_aal2()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_site_admin()
    and coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

comment on function public.is_site_admin() is
  'True only for the allowlisted owner Supabase Auth user.';
comment on function public.is_site_admin_aal2() is
  'True only for the allowlisted owner with an aal2 (TOTP-verified) session.';

revoke all on function public.is_site_admin() from public, anon, authenticated;
revoke all on function public.is_site_admin_aal2() from public, anon, authenticated;
grant execute on function public.is_site_admin() to authenticated;
grant execute on function public.is_site_admin_aal2() to authenticated;
