-- Phase 1 database tests: schema, grants, RLS policies, constraints and the
-- controlled audit function. Covers anon, authenticated non-owner,
-- owner AAL1, owner AAL2 and service_role.
--
-- Run with `supabase test db` (local Supabase stack) or
-- `bash scripts/db/local-test.sh` (standalone Supabase Postgres image).
-- Every fixture and change is rolled back.

begin;

create extension if not exists pgtap with schema extensions;

select extensions.plan(85);

-- Fixtures (as the migration role; rolled back at the end) --------------------

insert into auth.users (id, email, aud, role)
values ('11111111-1111-4111-8111-111111111111', 'owner@example.test', 'authenticated', 'authenticated');

insert into app_private.admin_users (user_id)
values ('11111111-1111-4111-8111-111111111111');

insert into public.places (id, name, slug, timezone) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'Ubud Hall', 'ubud-hall', 'Asia/Makassar'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'Draft Place', 'draft-place', 'Asia/Makassar'),
  ('aaaaaaaa-0000-4000-8000-000000000003', 'Unused Place', 'unused-place', 'Asia/Makassar');

insert into public.media_assets
  (id, object_path, mime_type, size_bytes, alt_en, owner_supplied)
values
  ('bbbbbbbb-0000-4000-8000-000000000001', 'public/hero-1.webp', 'image/webp', 120000, 'Public hero', true),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'draft/hero-2.webp', 'image/webp', 120000, 'Draft hero', true),
  ('bbbbbbbb-0000-4000-8000-000000000003', 'sample/hero-3.webp', 'image/webp', 120000, 'Sample hero', true);

insert into public.events
  (id, slug, title_en, starts_at, ends_at, timezone, place_id, venue_name,
   publication_status, source_url, last_verified_at, cover_asset_id, sample, published_at)
values
  ('cccccccc-0000-4000-8000-000000000001', 'public-event', 'Public Event',
   '2027-01-10 10:00+08', '2027-01-10 12:00+08', 'Asia/Makassar',
   'aaaaaaaa-0000-4000-8000-000000000001', null,
   'published', 'https://example.test/events/public', now(),
   'bbbbbbbb-0000-4000-8000-000000000001', false, now()),
  ('cccccccc-0000-4000-8000-000000000002', 'draft-event', 'Draft Event',
   '2027-01-11 10:00+08', null, 'Asia/Makassar',
   'aaaaaaaa-0000-4000-8000-000000000002', null,
   'draft', null, null,
   'bbbbbbbb-0000-4000-8000-000000000002', false, null),
  ('cccccccc-0000-4000-8000-000000000003', 'sample-event', 'Sample Event',
   '2027-01-12 10:00+08', null, 'Asia/Makassar',
   null, 'Sample Venue',
   'published', 'https://example.test/events/sample', now(),
   'bbbbbbbb-0000-4000-8000-000000000003', true, now());

insert into public.event_category_map (event_id, category_id)
select 'cccccccc-0000-4000-8000-000000000001', id from public.event_categories where slug = 'culture';
insert into public.event_category_map (event_id, category_id)
select 'cccccccc-0000-4000-8000-000000000002', id from public.event_categories where slug = 'art';

insert into public.stories (slug, title_en, publication_status, sample, hero_asset_id, published_at)
values
  ('public-story', 'Public Story', 'published', false, 'bbbbbbbb-0000-4000-8000-000000000001', now()),
  ('draft-story', 'Draft Story', 'draft', false, null, null);

insert into public.videos (title_en, platform, external_url, publication_status, sample, published_at)
values
  ('Public Video', 'other', 'https://example.test/video/1', 'published', false, now()),
  ('Draft Video', 'other', 'https://example.test/video/2', 'draft', false, null);

insert into public.services (slug, title_en, publication_status, is_enabled)
values
  ('public-service', 'Public Service', 'published', true),
  ('hidden-service', 'Hidden Service', 'published', false),
  ('draft-service', 'Draft Service', 'draft', true);

insert into public.event_categories (slug, name_en, name_zh, sort_order, is_active)
values ('inactive-category', 'Inactive', '未启用', 999, false);

insert into public.contact_messages (name, email, message)
values ('Test Visitor', 'visitor@example.test', 'Hello there');

insert into public.daily_metrics (day, metric, route_key, language, device_class, country_code, count)
values ('2026-12-22', 'page_view', 'home', 'en', 'phone', 'ID', 5);

insert into public.admin_audit_log (actor_user_id, action, entity_type, metadata)
values ('11111111-1111-4111-8111-111111111111', 'update', 'events', '{"fixture": true}'::jsonb);

insert into storage.objects (bucket_id, name, metadata) values
  ('media', 'public/hero-1.webp', '{"mimetype": "image/webp", "size": 120000}'),
  ('media', 'draft/hero-2.webp', '{"mimetype": "image/webp", "size": 120000}'),
  ('media', 'sample/hero-3.webp', '{"mimetype": "image/webp", "size": 120000}'),
  ('media', 'unreferenced/photo.webp', '{"mimetype": "image/webp", "size": 1000}');

-- Structure, grants and seed facts -------------------------------------------

select extensions.is(
  (select count(*) from pg_class c
   join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0::bigint,
  'every public table has RLS enabled'
);

select extensions.is(
  (select count(*) from pg_class c
   join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r'),
  11::bigint,
  'eleven public content tables exist'
);

select extensions.ok(
  has_table_privilege('anon', 'public.events', 'SELECT'),
  'anon has SELECT grant on events'
);
select extensions.ok(
  not has_table_privilege('anon', 'public.events', 'INSERT'),
  'anon has no INSERT grant on events'
);
select extensions.ok(
  not has_table_privilege('anon', 'public.contact_messages', 'SELECT'),
  'anon has no SELECT grant on contact_messages'
);
select extensions.ok(
  not has_table_privilege('authenticated', 'public.contact_messages', 'SELECT'),
  'authenticated has no direct SELECT grant on contact_messages'
);
select extensions.ok(
  not has_schema_privilege('anon', 'app_private', 'USAGE'),
  'anon has no USAGE on app_private'
);
select extensions.ok(
  not has_schema_privilege('authenticated', 'app_private', 'USAGE'),
  'authenticated has no USAGE on app_private'
);
select extensions.is(
  (select count(*) from public.event_categories where is_active),
  11::bigint,
  'eleven active categories are seeded'
);
select extensions.is(
  (select count(*) from storage.buckets where id = 'media' and public = false),
  1::bigint,
  'private media bucket exists'
);

-- Anonymous -------------------------------------------------------------------

set local role anon;
set local request.jwt.claim.sub = '';
set local request.jwt.claims = '{"role": "anon"}';

select extensions.results_eq(
  'select slug from public.events order by slug',
  $$ values ('public-event'::text) $$,
  'anon sees only published non-sample events'
);
select extensions.results_eq(
  'select slug from public.places order by slug',
  $$ values ('ubud-hall'::text) $$,
  'anon sees only places referenced by public events'
);
select extensions.is(
  (select count(*) from public.event_categories),
  11::bigint,
  'anon sees only active categories'
);
select extensions.is(
  (select count(*) from public.event_category_map),
  1::bigint,
  'anon sees category links only for public events'
);
select extensions.results_eq(
  'select object_path from public.media_assets order by object_path',
  $$ values ('public/hero-1.webp'::text) $$,
  'anon sees only media assets referenced by public content'
);
select extensions.results_eq(
  'select slug from public.stories order by slug',
  $$ values ('public-story'::text) $$,
  'anon sees only published non-sample stories'
);
select extensions.results_eq(
  'select title_en from public.videos order by title_en',
  $$ values ('Public Video'::text) $$,
  'anon sees only published non-sample videos'
);
select extensions.results_eq(
  'select slug from public.services order by slug',
  $$ values ('public-service'::text) $$,
  'anon sees only enabled published services'
);
select extensions.throws_ok(
  $$ select count(*) from public.contact_messages $$,
  42501,
  null,
  'anon cannot read contact_messages'
);
select extensions.throws_ok(
  $$ insert into public.contact_messages (name, email, message) values ('x', 'x@example.test', 'x') $$,
  42501,
  null,
  'anon cannot insert contact_messages directly'
);
select extensions.throws_ok(
  $$ select count(*) from public.admin_audit_log $$,
  42501,
  null,
  'anon cannot read admin_audit_log'
);
select extensions.throws_ok(
  $$ select count(*) from public.daily_metrics $$,
  42501,
  null,
  'anon cannot read daily_metrics'
);
select extensions.throws_ok(
  $$ select count(*) from app_private.admin_users $$,
  42501,
  null,
  'anon cannot read the admin allowlist'
);
select extensions.throws_ok(
  $$ insert into public.events (slug, title_en, starts_at, timezone, venue_name)
     values ('anon-event', 'Anon Event', now(), 'Asia/Makassar', 'Venue') $$,
  42501,
  null,
  'anon cannot insert events'
);
select extensions.throws_ok(
  $$ select public.is_site_admin() $$,
  42501,
  null,
  'anon cannot execute is_site_admin'
);
select extensions.results_eq(
  'select name from storage.objects order by name',
  $$ values ('public/hero-1.webp'::text) $$,
  'anon storage read is limited to assets referenced by public content'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'anon/evil.webp', '{"mimetype": "image/webp", "size": 100}') $$,
  42501,
  null,
  'anon cannot insert storage objects'
);

reset role;

-- Authenticated non-owner (AAL2) ---------------------------------------------

set local role authenticated;
set local request.jwt.claim.sub = '22222222-2222-4222-8222-222222222222';
set local request.jwt.claims =
  '{"sub": "22222222-2222-4222-8222-222222222222", "role": "authenticated", "aal": "aal2"}';

select extensions.is(public.is_site_admin(), false, 'non-owner is not site admin');
select extensions.is(public.is_site_admin_aal2(), false, 'non-owner is not site admin at aal2');
select extensions.results_eq(
  'select slug from public.events order by slug',
  $$ values ('public-event'::text) $$,
  'non-owner sees only public events'
);
select extensions.results_eq(
  'select slug from public.places order by slug',
  $$ values ('ubud-hall'::text) $$,
  'non-owner sees only public places'
);
select extensions.is(
  (select count(*) from public.event_categories),
  11::bigint,
  'non-owner sees only active categories'
);
select extensions.results_eq(
  $$ with u as (
    update public.events set title_en = 'Changed' where slug = 'public-event' returning 1
  ) select count(*) from u $$,
  $$ select 0::bigint $$,
  'non-owner cannot update events'
);
select extensions.results_eq(
  $$ with d as (delete from public.events where slug = 'draft-event' returning 1) select count(*) from d $$,
  $$ select 0::bigint $$,
  'non-owner cannot delete events'
);
select extensions.throws_ok(
  $$ insert into public.events (slug, title_en, starts_at, timezone, venue_name)
     values ('attacker-event', 'Attacker Event', now(), 'Asia/Makassar', 'Venue') $$,
  42501,
  null,
  'non-owner cannot insert events'
);
select extensions.is(
  (select count(*) from public.admin_audit_log),
  0::bigint,
  'non-owner cannot read admin_audit_log'
);
select extensions.is(
  (select count(*) from public.daily_metrics),
  0::bigint,
  'non-owner cannot read daily_metrics'
);
select extensions.throws_ok(
  $$ select count(*) from public.contact_messages $$,
  42501,
  null,
  'non-owner cannot read contact_messages'
);
select extensions.throws_ok(
  $$ insert into app_private.admin_users (user_id)
     values ('22222222-2222-4222-8222-222222222222') $$,
  42501,
  null,
  'non-owner cannot add themselves to the admin allowlist'
);
select extensions.throws_ok(
  $$ select public.record_admin_action('publish', 'events', null, '{}'::jsonb) $$,
  42501,
  null,
  'non-owner cannot write audit log rows'
);
select extensions.results_eq(
  'select name from storage.objects order by name',
  $$ values ('public/hero-1.webp'::text) $$,
  'non-owner storage read is limited to public assets'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'nonowner/evil.webp', '{"mimetype": "image/webp", "size": 100}') $$,
  42501,
  null,
  'non-owner cannot upload storage objects'
);
select extensions.results_eq(
  $$ with u as (
    update storage.objects set metadata = '{}'::jsonb
    where name = 'public/hero-1.webp' returning 1
  ) select count(*) from u $$,
  $$ select 0::bigint $$,
  'non-owner cannot update storage objects'
);

reset role;

-- Owner at AAL1 (password only, no TOTP) -------------------------------------

set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claims =
  '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated", "aal": "aal1"}';

select extensions.is(public.is_site_admin(), true, 'owner is site admin');
select extensions.is(public.is_site_admin_aal2(), false, 'owner at aal1 is not aal2');
select extensions.is(
  (select count(*) from public.events),
  3::bigint,
  'owner at aal1 can read every event, including drafts and samples'
);
select extensions.results_eq(
  'select slug from public.places order by slug',
  $$ values ('draft-place'::text), ('ubud-hall'::text), ('unused-place'::text) $$,
  'owner at aal1 can read every place'
);
select extensions.results_eq(
  $$ with u as (
    update public.events set title_en = 'Changed' where slug = 'public-event' returning 1
  ) select count(*) from u $$,
  $$ select 0::bigint $$,
  'owner at aal1 cannot update events'
);
select extensions.throws_ok(
  $$ insert into public.events (slug, title_en, starts_at, timezone, venue_name)
     values ('aal1-event', 'AAL1 Event', now(), 'Asia/Makassar', 'Venue') $$,
  42501,
  null,
  'owner at aal1 cannot insert events'
);
select extensions.results_eq(
  $$ with d as (delete from public.events where slug = 'draft-event' returning 1) select count(*) from d $$,
  $$ select 0::bigint $$,
  'owner at aal1 cannot delete events'
);
select extensions.is(
  (select count(*) from public.admin_audit_log),
  0::bigint,
  'owner at aal1 cannot read admin_audit_log'
);
select extensions.is(
  (select count(*) from public.daily_metrics),
  0::bigint,
  'owner at aal1 cannot read daily_metrics'
);
select extensions.throws_ok(
  $$ select count(*) from public.contact_messages $$,
  42501,
  null,
  'owner at aal1 cannot read contact_messages'
);
select extensions.throws_ok(
  $$ select public.record_admin_action('update', 'events', null, '{}'::jsonb) $$,
  42501,
  null,
  'owner at aal1 cannot write audit log rows'
);
select extensions.is(
  (select count(*) from storage.objects),
  4::bigint,
  'owner at aal1 can read media objects'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'aal1/new.webp', '{"mimetype": "image/webp", "size": 100}') $$,
  42501,
  null,
  'owner at aal1 cannot upload storage objects'
);

reset role;

-- Owner at AAL2 (TOTP verified) -----------------------------------------------

set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set local request.jwt.claims =
  '{"sub": "11111111-1111-4111-8111-111111111111", "role": "authenticated", "aal": "aal2"}';

select extensions.is(public.is_site_admin_aal2(), true, 'owner at aal2 is aal2');
select extensions.is(
  (select count(*) from public.events),
  3::bigint,
  'owner at aal2 can read every event'
);
select extensions.lives_ok(
  $$ insert into public.events (slug, title_en, starts_at, timezone, venue_name)
     values ('owner-created', 'Owner Created', now(), 'Asia/Makassar', 'Ubud Hall') $$,
  'owner at aal2 can insert a draft event'
);
select extensions.is(
  (select count(*) from public.events where slug = 'owner-created'),
  1::bigint,
  'inserted event persists'
);
select extensions.results_eq(
  $$ with u as (
    update public.events set title_en = 'Updated Event' where slug = 'public-event' returning 1
  ) select count(*) from u $$,
  $$ select 1::bigint $$,
  'owner at aal2 can update events'
);
select extensions.is(
  (select title_en from public.events where slug = 'public-event'),
  'Updated Event',
  'event update applied'
);
select extensions.results_eq(
  $$ with d as (delete from public.events where slug = 'owner-created' returning 1) select count(*) from d $$,
  $$ select 1::bigint $$,
  'owner at aal2 can delete events'
);
select extensions.throws_ok(
  $$ insert into public.events
       (slug, title_en, starts_at, timezone, venue_name, publication_status, source_url)
     values ('bad-publish', 'No Verification', now(), 'Asia/Makassar', 'Venue', 'published',
             'https://example.test/src') $$,
  23514,
  null,
  'published event without verification timestamp is rejected'
);
select extensions.throws_ok(
  $$ insert into public.events (slug, title_en, starts_at, timezone, venue_name, price_type, price_amount)
     values ('paid-free', 'Paid Free', now(), 'Asia/Makassar', 'Venue', 'free', 10) $$,
  23514,
  null,
  'free event with a positive price is rejected'
);
select extensions.throws_ok(
  $$ insert into public.events (slug, title_en, starts_at, ends_at, timezone, venue_name)
     values ('bad-ends', 'Bad Ends', now(), now() - interval '1 hour', 'Asia/Makassar', 'Venue') $$,
  23514,
  null,
  'event ending before it starts is rejected'
);
select extensions.throws_ok(
  $$ insert into public.media_assets (object_path, mime_type, size_bytes)
     values ('x/no-alt.webp', 'image/webp', 1000) $$,
  23514,
  null,
  'media asset without alt text or decorative flag is rejected'
);
select extensions.lives_ok(
  $$ insert into public.media_assets (object_path, mime_type, size_bytes, alt_en, owner_supplied)
     values ('owner/photo.webp', 'image/webp', 1000, 'Owner photo', true) $$,
  'owner at aal2 can add a valid media asset'
);
select extensions.throws_ok(
  $$ insert into app_private.admin_users (user_id)
     values ('22222222-2222-4222-8222-222222222222') $$,
  42501,
  null,
  'owner cannot insert into the admin allowlist through the API'
);
select extensions.is(
  (select count(*) from public.admin_audit_log),
  1::bigint,
  'owner at aal2 reads the audit log fixture'
);
select extensions.lives_ok(
  $$ select public.record_admin_action(
       'publish', 'events', 'cccccccc-0000-4000-8000-000000000001'::uuid, '{"note": "test"}'::jsonb
     ) $$,
  'owner at aal2 can record an audit action'
);
select extensions.results_eq(
  $$ select actor_user_id::text from public.admin_audit_log where action = 'publish' $$,
  $$ select '11111111-1111-4111-8111-111111111111'::text $$,
  'audit actor is taken from auth.uid()'
);
select extensions.is(
  (select count(*) from public.admin_audit_log),
  2::bigint,
  'audit log now has two rows'
);
select extensions.is(
  (select count(*) from public.daily_metrics),
  1::bigint,
  'owner at aal2 can read daily_metrics'
);
select extensions.throws_ok(
  $$ insert into public.daily_metrics (day, metric) values ('2026-12-23', 'page_view') $$,
  42501,
  null,
  'authenticated roles cannot write daily_metrics directly'
);
select extensions.throws_ok(
  $$ select count(*) from public.contact_messages $$,
  42501,
  null,
  'owner cannot read contact_messages directly; a protected endpoint is required'
);
select extensions.is(
  (select count(*) from storage.objects),
  4::bigint,
  'owner at aal2 can read media objects'
);
select extensions.lives_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'owner/upload-abc123.webp', '{"mimetype": "image/webp", "size": 2048}') $$,
  'owner at aal2 can upload an allowed image object'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'owner/evil.svg', '{"mimetype": "image/svg+xml", "size": 100}') $$,
  42501,
  null,
  'SVG upload is rejected'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', 'owner/huge.webp', '{"mimetype": "image/webp", "size": 20000000}') $$,
  42501,
  null,
  'oversized upload is rejected'
);
select extensions.throws_ok(
  $$ insert into storage.objects (bucket_id, name, metadata)
     values ('media', '../evil.webp', '{"mimetype": "image/webp", "size": 100}') $$,
  42501,
  null,
  'path traversal object name is rejected'
);
select extensions.results_eq(
  $$ with u as (
    update storage.objects
    set metadata = '{"mimetype": "image/png", "size": 4096}'
    where name = 'owner/upload-abc123.webp' returning 1
  ) select count(*) from u $$,
  $$ select 1::bigint $$,
  'owner at aal2 can update an uploaded object'
);
select extensions.results_eq(
  $$ with d as (delete from storage.objects where name = 'owner/upload-abc123.webp' returning 1) select count(*) from d $$,
  $$ select 1::bigint $$,
  'owner at aal2 can delete an uploaded object'
);

reset role;

-- Service role (protected Worker endpoints only) ------------------------------

set local role service_role;
set local request.jwt.claim.sub = '';
set local request.jwt.claims = '{"role": "service_role"}';

select extensions.is(
  (select count(*) from public.contact_messages),
  1::bigint,
  'service_role can read contact_messages for protected endpoints'
);
select extensions.is(
  (select count(*) from public.events),
  3::bigint,
  'service_role can read every event'
);

reset role;

select * from extensions.finish();

rollback;
