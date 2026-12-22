-- 4. Private Storage bucket and object policies for media assets.
-- The bucket is private. Reads are allowed only for objects referenced by
-- published, non-sample content (or for the allowlisted owner).
-- Uploads/deletes require owner + AAL2, an allowed image type, size <= 10 MiB
-- and a safe object path. Generate opaque object keys in the application.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_objects_public_read on storage.objects;
create policy media_objects_public_read on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'media'
    and exists (
      select 1
      from public.media_assets ma
      where ma.bucket = 'media'
        and ma.object_path = storage.objects.name
        and (
          exists (
            select 1
            from public.events e
            where e.cover_asset_id = ma.id
              and e.publication_status = 'published'
              and e.sample = false
          )
          or exists (
            select 1
            from public.stories s
            where s.hero_asset_id = ma.id
              and s.publication_status = 'published'
              and s.sample = false
          )
          or exists (
            select 1
            from public.videos v
            where v.thumbnail_asset_id = ma.id
              and v.publication_status = 'published'
              and v.sample = false
          )
          or exists (
            select 1
            from public.services s
            where s.cover_asset_id = ma.id
              and s.publication_status = 'published'
              and s.is_enabled
          )
        )
    )
  );

drop policy if exists media_objects_owner_read on storage.objects;
create policy media_objects_owner_read on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and public.is_site_admin());

drop policy if exists media_objects_owner_insert on storage.objects;
create policy media_objects_owner_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'media'
    and public.is_site_admin_aal2()
    and name ~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,255}$'
    and name !~ '(^|/)\.\.(/|$)'
    and coalesce(metadata ->> 'mimetype', '') in (
      'image/jpeg', 'image/png', 'image/webp', 'image/avif'
    )
    and coalesce(metadata ->> 'size', '') ~ '^[0-9]{1,9}$'
    and (metadata ->> 'size')::bigint between 1 and 10485760
  );

drop policy if exists media_objects_owner_update on storage.objects;
create policy media_objects_owner_update on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and public.is_site_admin_aal2())
  with check (
    bucket_id = 'media'
    and public.is_site_admin_aal2()
    and name ~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,255}$'
    and name !~ '(^|/)\.\.(/|$)'
    and coalesce(metadata ->> 'mimetype', '') in (
      'image/jpeg', 'image/png', 'image/webp', 'image/avif'
    )
    and coalesce(metadata ->> 'size', '') ~ '^[0-9]{1,9}$'
    and (metadata ->> 'size')::bigint between 1 and 10485760
  );

drop policy if exists media_objects_owner_delete on storage.objects;
create policy media_objects_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and public.is_site_admin_aal2());
