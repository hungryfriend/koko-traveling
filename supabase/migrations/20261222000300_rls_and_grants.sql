-- 3. Explicit grants, RLS policies and the audited admin action function.
-- RLS and SQL grants are tested together in supabase/tests/.

-- Schema usage is required before table grants apply (hosted Supabase already
-- grants this; repeating it keeps migrations self-contained for local tests).
grant usage on schema public to anon, authenticated, service_role;

-- Start from deny for API roles. Supabase grants ALL on new public tables to
-- anon/authenticated/service_role by default, so every privilege is explicit.
revoke all on all tables in schema public from public, anon, authenticated;
revoke all on all sequences in schema public from public, anon, authenticated;

-- Future tables/functions created by this migration role stay closed by default.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

-- Service role keeps full access for protected Worker endpoints and backups.
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Enable RLS on every exposed table (deny by default until a policy allows).
alter table public.places enable row level security;
alter table public.event_categories enable row level security;
alter table public.events enable row level security;
alter table public.event_category_map enable row level security;
alter table public.stories enable row level security;
alter table public.videos enable row level security;
alter table public.media_assets enable row level security;
alter table public.services enable row level security;
alter table public.contact_messages enable row level security;
alter table public.daily_metrics enable row level security;
alter table public.admin_audit_log enable row level security;

-- Table grants -----------------------------------------------------------------

-- Publicly readable content tables (rows are filtered by RLS below).
grant select on
  public.places,
  public.event_categories,
  public.events,
  public.event_category_map,
  public.stories,
  public.videos,
  public.media_assets,
  public.services
to anon, authenticated;

-- Owner writes go through authenticated + RLS (allowlist + aal2 required).
grant insert, update, delete on
  public.places,
  public.event_categories,
  public.events,
  public.event_category_map,
  public.stories,
  public.videos,
  public.media_assets,
  public.services
to authenticated;

-- Owner-only tables: no direct access for anon. Owner reads (AAL2) use a
-- narrow grant + RLS; contact messages are reachable only through a protected
-- Worker endpoint using service_role (never from the browser).
grant select on public.admin_audit_log to authenticated;
grant select on public.daily_metrics to authenticated;
revoke all on public.contact_messages from public, anon, authenticated;

-- Public read policies ---------------------------------------------------------

create policy places_public_read on public.places
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.events e
      where e.place_id = places.id
        and e.publication_status = 'published'
        and e.sample = false
    )
  );

create policy event_categories_public_read on public.event_categories
  for select to anon, authenticated
  using (is_active);

create policy events_public_read on public.events
  for select to anon, authenticated
  using (publication_status = 'published' and sample = false);

create policy event_category_map_public_read on public.event_category_map
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.events e
      where e.id = event_category_map.event_id
        and e.publication_status = 'published'
        and e.sample = false
    )
  );

create policy stories_public_read on public.stories
  for select to anon, authenticated
  using (publication_status = 'published' and sample = false);

create policy videos_public_read on public.videos
  for select to anon, authenticated
  using (publication_status = 'published' and sample = false);

create policy services_public_read on public.services
  for select to anon, authenticated
  using (publication_status = 'published' and is_enabled);

create policy media_assets_public_read on public.media_assets
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.events e
      where e.cover_asset_id = media_assets.id
        and e.publication_status = 'published'
        and e.sample = false
    )
    or exists (
      select 1
      from public.stories s
      where s.hero_asset_id = media_assets.id
        and s.publication_status = 'published'
        and s.sample = false
    )
    or exists (
      select 1
      from public.videos v
      where v.thumbnail_asset_id = media_assets.id
        and v.publication_status = 'published'
        and v.sample = false
    )
    or exists (
      select 1
      from public.services s
      where s.cover_asset_id = media_assets.id
        and s.publication_status = 'published'
        and s.is_enabled
    )
  );

-- Owner read policies (AAL1 is enough to read; mutations need AAL2) -----------

create policy places_owner_read on public.places
  for select to authenticated
  using (public.is_site_admin());

create policy event_categories_owner_read on public.event_categories
  for select to authenticated
  using (public.is_site_admin());

create policy events_owner_read on public.events
  for select to authenticated
  using (public.is_site_admin());

create policy event_category_map_owner_read on public.event_category_map
  for select to authenticated
  using (public.is_site_admin());

create policy stories_owner_read on public.stories
  for select to authenticated
  using (public.is_site_admin());

create policy videos_owner_read on public.videos
  for select to authenticated
  using (public.is_site_admin());

create policy media_assets_owner_read on public.media_assets
  for select to authenticated
  using (public.is_site_admin());

create policy services_owner_read on public.services
  for select to authenticated
  using (public.is_site_admin());

-- Owner write policies (AAL2 required) ----------------------------------------

create policy places_owner_insert on public.places
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy places_owner_update on public.places
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy places_owner_delete on public.places
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy event_categories_owner_insert on public.event_categories
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy event_categories_owner_update on public.event_categories
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy event_categories_owner_delete on public.event_categories
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy events_owner_insert on public.events
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy events_owner_update on public.events
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy events_owner_delete on public.events
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy event_category_map_owner_insert on public.event_category_map
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy event_category_map_owner_update on public.event_category_map
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy event_category_map_owner_delete on public.event_category_map
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy stories_owner_insert on public.stories
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy stories_owner_update on public.stories
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy stories_owner_delete on public.stories
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy videos_owner_insert on public.videos
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy videos_owner_update on public.videos
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy videos_owner_delete on public.videos
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy media_assets_owner_insert on public.media_assets
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy media_assets_owner_update on public.media_assets
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy media_assets_owner_delete on public.media_assets
  for delete to authenticated
  using (public.is_site_admin_aal2());

create policy services_owner_insert on public.services
  for insert to authenticated
  with check (public.is_site_admin_aal2());
create policy services_owner_update on public.services
  for update to authenticated
  using (public.is_site_admin_aal2())
  with check (public.is_site_admin_aal2());
create policy services_owner_delete on public.services
  for delete to authenticated
  using (public.is_site_admin_aal2());

-- Owner-only read policies for metrics and audit log (AAL2 only) --------------

create policy daily_metrics_owner_read on public.daily_metrics
  for select to authenticated
  using (public.is_site_admin_aal2());

create policy admin_audit_log_owner_read on public.admin_audit_log
  for select to authenticated
  using (public.is_site_admin_aal2());

-- Controlled audit write: only the allowlisted owner at AAL2 can insert a log
-- row, and only through this function. The actor is always auth.uid().

create or replace function public.record_admin_action(
  p_action text,
  p_entity_type text,
  p_entity_id uuid default null,
  p_metadata jsonb default '{}'::jsonb
)
returns public.admin_audit_log
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.admin_audit_log;
begin
  if not public.is_site_admin_aal2() then
    raise exception 'owner aal2 session required' using errcode = '42501';
  end if;
  if p_action is null or p_action !~ '^[a-z_]{2,40}$' then
    raise exception 'invalid action' using errcode = '22023';
  end if;
  if p_entity_type is null or char_length(btrim(p_entity_type)) not between 1 and 64 then
    raise exception 'invalid entity_type' using errcode = '22023';
  end if;
  if p_metadata is null
    or jsonb_typeof(p_metadata) <> 'object'
    or octet_length(p_metadata::text) > 2000
  then
    raise exception 'invalid metadata' using errcode = '22023';
  end if;

  insert into public.admin_audit_log (actor_user_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), p_action, btrim(p_entity_type), p_entity_id, p_metadata)
  returning * into v_row;

  return v_row;
end;
$$;

comment on function public.record_admin_action(text, text, uuid, jsonb) is
  'Owner-only (AAL2) audit write. Actor is taken from auth.uid(), never from input. Never pass credentials or message bodies in metadata.';

revoke all on function public.record_admin_action(text, text, uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.record_admin_action(text, text, uuid, jsonb) to authenticated;
