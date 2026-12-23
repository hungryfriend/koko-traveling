-- 2. Content schema for Koko Traveling V2 (docs/DATA-MODEL.md).
-- Grants and RLS policies are separate (next migration) so every grant is explicit.

create type public.publication_status as enum ('draft', 'needs_review', 'published', 'archived');
create type public.event_status as enum ('scheduled', 'postponed', 'cancelled', 'sold_out', 'completed');
create type public.price_type as enum ('free', 'paid', 'donation', 'unknown');
create type public.service_price_type as enum ('fixed', 'starting_at', 'quote');
create type public.price_basis as enum ('per_person', 'per_vehicle', 'per_group', 'per_day', 'fixed', 'quote');
create type public.video_platform as enum ('youtube', 'bilibili', 'other');
create type public.contact_message_status as enum ('new', 'replied', 'closed', 'spam');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Shared slug format: lowercase letters, digits and single hyphens.
-- Places ---------------------------------------------------------------------

create table public.places (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  area text,
  regency text,
  province text,
  country_code char(2) not null default 'ID' check (country_code ~ '^[A-Z]{2}$'),
  address text,
  latitude numeric(9, 6),
  longitude numeric(9, 6),
  timezone text not null default 'Asia/Makassar'
    check (char_length(btrim(timezone)) between 1 and 64),
  official_url text check (official_url is null or official_url ~ '^https://'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint places_coordinates_pair check ((latitude is null) = (longitude is null)),
  constraint places_latitude_range check (latitude is null or latitude between -90 and 90),
  constraint places_longitude_range check (longitude is null or longitude between -180 and 180)
);

-- Event categories -----------------------------------------------------------

create table public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name_en text not null check (char_length(btrim(name_en)) between 1 and 100),
  name_zh text not null check (char_length(btrim(name_zh)) between 1 and 100),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Media assets ---------------------------------------------------------------

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media' check (bucket = 'media'),
  object_path text not null unique check (
    object_path ~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,255}$'
    and object_path !~ '(^|/)\.\.(/|$)'
  ),
  mime_type text not null check (
    mime_type in ('image/jpeg', 'image/png', 'image/webp', 'image/avif')
  ),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt_en text,
  alt_zh text,
  is_decorative boolean not null default false,
  credit text,
  source_url text check (source_url is null or source_url ~ '^https://'),
  license_name text,
  license_url text check (license_url is null or license_url ~ '^https://'),
  owner_supplied boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- No asset may be published without English alt text or an explicit decorative flag.
  constraint media_assets_alt_or_decorative check (
    is_decorative or (alt_en is not null and char_length(btrim(alt_en)) > 0)
  ),
  -- Owner-supplied assets or assets with a recorded credit/license.
  constraint media_assets_credit_or_license check (
    owner_supplied
    or nullif(btrim(credit), '') is not null
    or nullif(btrim(license_name), '') is not null
  )
);

-- Events ---------------------------------------------------------------------

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title_en text not null check (char_length(btrim(title_en)) between 1 and 200),
  title_zh text,
  summary_en text,
  summary_zh text,
  description_en text,
  description_zh text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  timezone text not null check (char_length(btrim(timezone)) between 1 and 64),
  is_all_day boolean not null default false,
  place_id uuid references public.places (id) on delete set null,
  venue_name text,
  venue_address_snapshot text,
  price_type public.price_type not null default 'unknown',
  price_amount numeric(12, 2),
  price_currency char(3) not null default 'IDR' check (price_currency ~ '^[A-Z]{3}$'),
  price_note_en text,
  price_note_zh text,
  publication_status public.publication_status not null default 'draft',
  event_status public.event_status not null default 'scheduled',
  source_name text,
  source_url text check (source_url is null or source_url ~ '^https://'),
  source_note text,
  last_verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  verification_note text,
  cover_asset_id uuid references public.media_assets (id) on delete set null,
  featured_priority integer not null default 0,
  sample boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_ends_after_starts check (ends_at is null or ends_at > starts_at),
  constraint events_price_amount_non_negative check (price_amount is null or price_amount >= 0),
  constraint events_free_price_zero check (
    price_type <> 'free' or price_amount is null or price_amount = 0
  ),
  -- A published event needs a title, a place or venue label, a source or source
  -- note, a verification timestamp and a publication timestamp.
  constraint events_published_requirements check (
    publication_status <> 'published'
    or (
      char_length(btrim(title_en)) > 0
      and (place_id is not null or nullif(btrim(venue_name), '') is not null)
      and (
        nullif(btrim(source_url), '') is not null
        or nullif(btrim(source_note), '') is not null
      )
      and last_verified_at is not null
      and published_at is not null
    )
  )
);

create index events_publication_starts_idx on public.events (publication_status, starts_at);
create index events_event_status_starts_idx on public.events (event_status, starts_at);
create index events_place_id_idx on public.events (place_id);
create index events_featured_priority_idx on public.events (featured_priority);

-- Event category map ---------------------------------------------------------

create table public.event_category_map (
  event_id uuid not null references public.events (id) on delete cascade,
  category_id uuid not null references public.event_categories (id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (event_id, category_id)
);

create index event_category_map_category_id_idx on public.event_category_map (category_id);

-- Stories --------------------------------------------------------------------

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title_en text not null check (char_length(btrim(title_en)) between 1 and 200),
  title_zh text,
  excerpt_en text,
  excerpt_zh text,
  body_en text,
  body_zh text,
  publication_status public.publication_status not null default 'draft',
  sample boolean not null default false,
  hero_asset_id uuid references public.media_assets (id) on delete set null,
  author_label text,
  source_notes text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stories_published_requirements check (
    publication_status <> 'published'
    or (char_length(btrim(title_en)) > 0 and published_at is not null)
  )
);

create index stories_publication_published_idx on public.stories (publication_status, published_at desc);

-- Videos ---------------------------------------------------------------------

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title_en text not null check (char_length(btrim(title_en)) between 1 and 200),
  title_zh text,
  description_en text,
  description_zh text,
  platform public.video_platform not null default 'other',
  external_url text not null check (external_url ~ '^https://'),
  thumbnail_asset_id uuid references public.media_assets (id) on delete set null,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  publication_status public.publication_status not null default 'draft',
  sample boolean not null default false,
  published_at timestamptz,
  source_credit text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint videos_published_requirements check (
    publication_status <> 'published'
    or (char_length(btrim(title_en)) > 0 and published_at is not null)
  )
);

create index videos_publication_published_idx on public.videos (publication_status, published_at desc);

-- Services (reserved for Phase 8) --------------------------------------------

create table public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title_en text not null check (char_length(btrim(title_en)) between 1 and 200),
  title_zh text,
  description_en text,
  description_zh text,
  price_type public.service_price_type not null default 'quote',
  price_amount numeric(12, 2) check (price_amount is null or price_amount >= 0),
  price_currency char(3) not null default 'IDR' check (price_currency ~ '^[A-Z]{3}$'),
  price_basis public.price_basis not null default 'quote',
  includes_en text,
  includes_zh text,
  excludes_en text,
  excludes_zh text,
  valid_until date,
  price_note_en text,
  price_note_zh text,
  publication_status public.publication_status not null default 'draft',
  is_enabled boolean not null default false,
  sort_order integer not null default 0,
  cover_asset_id uuid references public.media_assets (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Contact messages (private; owner-only access through a protected endpoint) ---

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text check (
    email is null
    or (char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
  ),
  contact_channel text check (
    contact_channel is null or char_length(btrim(contact_channel)) between 1 and 200
  ),
  message text not null check (char_length(btrim(message)) between 1 and 4000),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'zh')),
  status public.contact_message_status not null default 'new',
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  deleted_at timestamptz,
  constraint contact_messages_contact_method check (email is not null or contact_channel is not null)
);

create index contact_messages_status_created_idx on public.contact_messages (status, created_at desc);

-- Aggregate daily metrics (no IP addresses, no per-visitor rows) --------------

create table public.daily_metrics (
  day date not null,
  metric text not null check (metric in ('page_view', 'event_open', 'filter_use', 'contact_submit')),
  route_key text not null default 'home' check (route_key ~ '^[a-z0-9_/-]{1,64}$'),
  language text not null default 'en' check (language in ('en', 'zh')),
  device_class text not null default 'unknown'
    check (device_class in ('phone', 'tablet', 'desktop', 'unknown')),
  -- ISO 3166-1 alpha-2 broad country; 'ZZ' means unknown.
  country_code char(2) not null default 'ZZ' check (country_code ~ '^[A-Z]{2}$'),
  count bigint not null default 0 check (count >= 0),
  updated_at timestamptz not null default now(),
  primary key (day, metric, route_key, language, device_class, country_code)
);

-- Admin audit log (owner-only) ------------------------------------------------

create table public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users (id) on delete set null,
  action text not null check (action ~ '^[a-z_]{2,40}$'),
  entity_type text not null check (char_length(btrim(entity_type)) between 1 and 64),
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb check (
    jsonb_typeof(metadata) = 'object' and octet_length(metadata::text) <= 2000
  ),
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_idx on public.admin_audit_log (created_at desc);

-- updated_at triggers ---------------------------------------------------------

create trigger places_set_updated_at before update on public.places
  for each row execute function public.set_updated_at();
create trigger event_categories_set_updated_at before update on public.event_categories
  for each row execute function public.set_updated_at();
create trigger media_assets_set_updated_at before update on public.media_assets
  for each row execute function public.set_updated_at();
create trigger events_set_updated_at before update on public.events
  for each row execute function public.set_updated_at();
create trigger stories_set_updated_at before update on public.stories
  for each row execute function public.set_updated_at();
create trigger videos_set_updated_at before update on public.videos
  for each row execute function public.set_updated_at();
create trigger services_set_updated_at before update on public.services
  for each row execute function public.set_updated_at();
create trigger daily_metrics_set_updated_at before update on public.daily_metrics
  for each row execute function public.set_updated_at();
