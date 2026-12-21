# Data model and database contract (V2)

This document defines the conceptual schema before migrations are written. Phase 1/3 must turn it into reviewed SQL migrations, constraints, indexes, grants and RLS tests. Do not silently drop fields used by the public UI.

## Shared rules

- PostgreSQL is the source of truth for owner-managed content.
- UUID primary keys. `created_at` and `updated_at` timestamps on editable records. Add indexes for public filters and joins.
- Separate publication state from real-world event state.
- Bilingual columns use `_en` and `_zh`. Traditional Chinese columns may be added later without changing the English/Simplified contract.
- Public queries return only published and non-sample records.
- Every exposed table has RLS enabled; grants and RLS policies are both explicit. Private/internal tables live in a non-exposed schema where possible.
- Store absolute event instants as `timestamptz`, and store the venue's IANA timezone separately.
- Do not store visitor IP addresses or raw analytics session identifiers.

## Tables

### `places`

- `id uuid primary key`
- `name text not null`
- `slug text unique not null`
- `area text`, `regency text`, `province text`, `country_code char(2) default 'ID'`
- `address text`
- `latitude numeric(9,6)`, `longitude numeric(9,6)` nullable; require both or neither and validate ranges
- `timezone text not null default 'Asia/Makassar'`
- `official_url text`, `created_at`, `updated_at`

Coordinates are optional. Do not create a public map marker when coordinates are missing or unverified.

### `event_categories`

- `id uuid primary key`, `slug text unique not null`
- `name_en text not null`, `name_zh text not null`
- `sort_order int`, `is_active boolean default true`

Seed the initial category set: Culture, Music, Food & Drink, Art, Nature, Sports, Community, Family, Nightlife, Markets & Shopping, Other. These labels can be localized in the UI dictionary; avoid hard-coded strings in components.

### `events`

- Identity/content: `id`, `slug`, `title_en`, `title_zh`, `summary_en`, `summary_zh`, `description_en`, `description_zh`
- Time: `starts_at timestamptz not null`, `ends_at timestamptz`, `timezone text not null`, `is_all_day boolean default false`
- Place: `place_id uuid references places`, optional `venue_name`, optional `venue_address_snapshot` for cases where venue details change
- Price: `price_type` enum (`free`, `paid`, `donation`, `unknown`), `price_amount numeric(12,2)`, `price_currency char(3) default 'IDR'`, `price_note_en`, `price_note_zh`
- Status: `publication_status` enum (`draft`, `needs_review`, `published`, `archived`); `event_status` enum (`scheduled`, `postponed`, `cancelled`, `sold_out`, `completed`)
- Source/verification: `source_name`, `source_url`, `source_note`, `last_verified_at timestamptz`, `verified_by uuid`, `verification_note`
- Presentation: `cover_asset_id`, `featured_priority int default 0`, `is_all_day`, `sample boolean default false`, `published_at`
- `created_at`, `updated_at`

Constraints:

- `ends_at` is null or later than `starts_at`.
- `price_amount` is null or non-negative.
- currency is a valid ISO 4217 code.
- if `price_type='free'`, amount should be null or zero; admin UI should not infer “free” from missing amount.
- `published` requires a title, start date, timezone, place or venue label, and source/source note; `last_verified_at` must be present before first publication.
- only `published AND sample=false` appears in public queries.
- indexes: `(publication_status, starts_at)`, `(event_status, starts_at)`, `place_id`, `featured_priority`, and text search/vector strategy to be selected after the real dataset is known.

Do not implement recurring events in V1. A recurring series is represented as individual event records until a real use case justifies a recurrence model.

### `event_category_map`

Join table `event_id`, `category_id`, composite primary key. RLS follows public event visibility; owner writes require admin and AAL2.

### `stories`

- `id`, `slug`, `title_en`, `title_zh`, `excerpt_en`, `excerpt_zh`, `body_en`, `body_zh`
- `publication_status`, `sample`, `hero_asset_id`, `author_label`, `published_at`
- `source_notes`, `created_at`, `updated_at`

Stories need an editorial byline/date and image credits. Untranslated content uses English fallback with an “English” language label.

### `videos`

- `id`, `title_en`, `title_zh`, `description_en`, `description_zh`
- `platform` (`youtube`, `bilibili`, `other`), `external_url`, `thumbnail_asset_id`, `duration_seconds`
- `publication_status`, `sample`, `published_at`, `source_credit`, `created_at`, `updated_at`

Do not autoplay. Load third-party video embeds only after a visitor explicitly chooses to play/open.

### `media_assets`

- `id`, `bucket`, `object_path`, `mime_type`, `size_bytes`, `width`, `height`
- `alt_en`, `alt_zh`, `credit`, `source_url`, `license_name`, `license_url`, `owner_supplied boolean`
- `created_at`, `updated_at`

No asset may be published without alt text or an explicit decorative-image flag and with an appropriate credit/license record. Storage paths should be opaque and unguessable; never accept arbitrary upload paths from the browser.

### `services` (reserved for Phase 8)

- `id`, `slug`, `title_en`, `title_zh`, `description_en`, `description_zh`
- `price_type` (`fixed`, `starting_at`, `quote`), `price_amount`, `price_currency`, `price_basis` (`per_person`, `per_vehicle`, `per_group`, `per_day`, `fixed`, `quote`)
- `includes_en`, `includes_zh`, `excludes_en`, `excludes_zh`, `valid_until`, `price_note_en`, `price_note_zh`
- `publication_status`, `is_enabled`, `sort_order`, `cover_asset_id`, `created_at`, `updated_at`

The service catalogue has no payment or booking fields. The only CTA is an external contact link or contact form.

### `contact_messages`

- `id`, `name`, `email` nullable, `contact_channel` nullable, `message`, `preferred_language`
- `status` (`new`, `replied`, `closed`, `spam`), `created_at`, `handled_at`, `deleted_at`

Restrict all reads/writes to the owner. Validate length and encoding, protect against HTML/script injection, and set a retention period (initial proposal: delete or anonymize closed messages after 180 days; owner must approve the period before launch). Do not send message content or contact data to an LLM.

### `daily_metrics`

Aggregate only; no per-visitor table. Suggested dimensions: `day`, `metric`, `route_key`, `language`, `device_class`, `country_code` nullable. Use a composite unique key and numeric counter. Metrics can include `page_view`, `event_open`, `filter_use`, `contact_submit`. Do not report unique visitors. Avoid high-cardinality route keys and do not store IP/session IDs.

### `admin_audit_log`

Owner-only record of admin actions: `id`, `actor_user_id`, `action`, `entity_type`, `entity_id`, `created_at`, minimal safe `metadata`. Never include credentials, tokens, contact message bodies or secrets. RLS: owner only.

### Private schema: `app_private.admin_users`

A private/non-exposed table containing the single permitted Supabase Auth user UUID. Seed it manually in the SQL editor after the owner's account is created. Revoke direct table access from `anon` and `authenticated`. Expose only a tightly written `SECURITY DEFINER` helper such as `public.is_site_admin()` with fixed `search_path`, minimal grants and tests. Never allow an authenticated user to insert themselves as an admin.

## Event date query contract

- The date picker is interpreted in the event's/selected region's timezone.
- For a selected local calendar date, compute the start and end instants for that date in the chosen IANA timezone and query events with `starts_at < day_end AND coalesce(ends_at, starts_at) >= day_start`.
- Multi-day events count on each local date they overlap.
- All-day events display as dates, not midnight times.
- Store instants in UTC internally; format in the event timezone at the edge/UI.
- Test DST transitions for non-Bali Indonesian/international test fixtures even though Bali does not observe DST.

## RLS/grant matrix (minimum)

| Table | Anonymous | Authenticated non-owner | Owner with AAL1 | Owner with AAL2 |
|---|---|---|---|---|
| `places` | Read public references only | Same | Read | Read/write |
| `event_categories` | Read active categories | Same | Read | Read/write |
| `events` | Read published, non-sample only | Same | Read only | Read/write |
| `event_category_map` | Read only where event is public | Same | Read only | Read/write |
| `stories`, `videos` | Read published, non-sample only | Same | Read only | Read/write |
| `media_assets` | Read assets referenced by public content | Same | Read only | Read/write |
| `services` | Read enabled/published only | Same | Read only | Read/write |
| `contact_messages` | Insert through validated endpoint only | No direct read | No read/write | Owner read/update/delete through protected endpoint |
| `daily_metrics` | No direct table access | No direct access | No direct access | Owner read; writes through constrained endpoint/function |
| `admin_audit_log` | No access | No access | No access | Owner read; writes via controlled function |

This matrix is a requirement, not a substitute for SQL tests. Test SQL grants, RLS policies, storage policies and API routes independently.

## Migration deliverables

For each migration: reversible where feasible, comments for sensitive policies, explicit grants/revokes, deterministic seed data, `supabase test db` coverage, and a test matrix for anonymous/non-owner/owner AAL1/owner AAL2. A migration cannot be considered complete just because it applies successfully.
