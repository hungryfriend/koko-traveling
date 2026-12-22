# Koko Traveling — product and interaction design (V2.2)

**Approved direction:** 21 December 2026.  
**Product:** Event discovery for Bali and Indonesia, with editorial travel content and a future services/price catalogue.  
**Visual system:** Island Field Journal — Dark Edition (`docs/DESIGN.md`). Use the dark theme reference for surface/material styling, the first concept reference for desktop homepage content composition, and `03-mobile-layout-reference.png` plus `docs/MOBILE-DESIGN.md` for phone layouts and behavior.

## 1. Product promise

When someone opens Koko Traveling, they should be able to answer four questions quickly:

1. What is happening in Bali or Indonesia?
2. When does it happen, in the event's local time?
3. Where is it, and what should I know before going?
4. Where can I verify details or contact the organizer?

The site is not a booking engine. It is a clear event guide and editorial showcase. Services and prices can be listed later; booking arrangements and payments remain manual and outside the site.

## 2. Audience and language

- Visitors planning what to do in Bali.
- Residents/expats looking for cultural, music, food, art, sport and community events.
- Indonesian visitors looking for events across Bali and other provinces.
- English and Chinese-speaking visitors.

Launch language paths: `/en/` (English) and `/zh/` (Simplified Chinese, `zh-Hans`). After launch: `/zh-tw/` (Traditional Chinese, `zh-Hant`). All UI strings and event content have language-aware fallback rules. A missing translation shows the English content with an explicit English-language indicator, not blank text.

## 3. Information architecture

Primary navigation order:

1. Events
2. Calendar
3. Stories
4. Videos
5. About
6. Contact

Services is hidden until the owner has real descriptions and prices to publish. Search is available from the navigation and event listing. The homepage is an event-first editorial front page, not a tour-agency sales page.

Core routes:

- `/en/`, `/zh/` — Home / event discovery.
- `/en/events/`, `/zh/events/` — Event finder with calendar and agenda views.
- `/en/events/{slug}/`, `/zh/events/{slug}/` — Event detail.
- `/en/stories/`, `/zh/stories/` and story detail pages.
- `/en/videos/`, `/zh/videos/`.
- `/en/about/`, `/zh/about/`.
- `/en/contact/`, `/zh/contact/`.
- `/en/services/`, `/zh/services/` — reserved, disabled until owner enables it.
- `/privacy/` — privacy information in both available launch languages.

## 4. Homepage experience

### 4.1 Hero: “Bali, happening now”

The hero follows the first concept's content arrangement, restyled entirely in the second concept's dark visual language. It is a living editorial event surface, not a full-screen intro gate.

- Full-width, cinematic Bali/Indonesia photography with a careful night-jungle gradient for legibility.
- Left zone: eyebrow `YOUR ISLAND EVENT DISCOVERY`, large display headline “Bali, happening now.”, one short supporting line and a clear “Explore events” / “Explore calendar” action.
- Right zone: one verified featured-event panel with thumbnail, event name, local date/time, venue/area, category, current status, source/verification cue and “View event”. This panel is dark enamel with restrained brass trim, not a large cream parchment card.
- Far-right or attached to the feature panel: a compact date rail for a few upcoming dates. It must be functional and filter/open the real agenda/calendar for the chosen date. It is not a decorative fake timeline.
- Under the hero: an experience-category strip using tactile dark controls and clearly labelled categories.
- Immediately after that: an “Up next” row of up to three event cards with image, date tile, title, location, category and status where applicable. On small screens it becomes a readable list.
- A Bali / Indonesia scope switch and Today / This weekend / This month shortcuts may appear near the hero or event finder, without crowding the headline.
- Main panel surfaces remain near-black/deep green; ivory is used for text and brass/gold for selected states and fine details. Parchment may appear only as a small ticket stub or label.
- All event information remains normal HTML text and must be visible immediately; never bake wording or event facts into the image.

Hero selection rules, in order:

1. An owner-pinned event with `featured_priority` and valid published state.
2. An event happening today with a verified source and valid status.
3. The nearest upcoming verified event.
4. An editor's pick or a clear “No featured event yet” fallback.

A daily visual treatment may vary (morning field note, weekend signal, after-dark listing) using the Bali date and the published event set. Do not randomly change event facts on every refresh. The hero's content changes when the owner publishes/updates events or the date window changes. Show `Updated`/`last checked` where it helps visitors judge freshness.

Visitors may manually switch featured events. No automatic carousel is required. No full-screen gate, forced animation or scroll lock.

### 4.2 Optional cinematic intro

Keep the original ambition for a cinematic motion-graphic hero, but make it optional. A “Take the scenic intro” action plays a short locally hosted sequence or a small frame-based experience. A “Skip intro” or ordinary page navigation remains available. The event hero is visible immediately and is never blocked by the film. Reduced-motion, Save-Data, JS failure and low-memory devices receive a still image or static illustration. The intro must not be a launch blocker.

### 4.3 Homepage order

1. Cinematic hero with left headline, right featured-event panel and a functional date rail.
2. Experience-category strip.
3. “Up next” row with up to three real, verified event cards.
4. Calendar/agenda preview, with a direct link to all events.
5. Bali/Indonesia discovery or region/map teaser when data is reliable.
6. Latest stories and videos.
7. About/contact and future services teaser only when enabled.

The event section must appear before stories and videos. Use real database counts only; omit counters when they add no value.

### 4.4 Mobile homepage composition

Follow `docs/MOBILE-DESIGN.md` and `mockups/v2-selected-design/03-mobile-layout-reference.png`. On phones, stack the hero headline and CTA, featured event, category chips, and “Up next” agenda. The date rail becomes a horizontal date selector. Do not compress the desktop right-hand feature panel beside the headline. The first viewport should reveal useful event information without requiring the visitor to play an intro or scroll through a decorative animation.

## 5. Event finder and calendar

Events are the most important feature. This section receives the most product and testing effort.

### 5.1 Three views

- **Agenda:** chronological event cards. Default on phones. Clear date dividers and “Today”, “Tomorrow” or weekday labels.
- **Calendar:** monthly grid. Monday first. Days with events show count dots/badges. Selected day has a clear state; days without events do not look interactive. Multi-day events appear on every date they overlap.
- **Map:** optional after launch or after coordinates/tile licensing are verified. Do not block launch on a map. Never display guessed pins or inaccurate boundaries.

### 5.2 Date and time behavior

Store event start/end instants as `timestamptz` and store the venue's IANA timezone separately. Bali default is `Asia/Makassar` (WITA). A Jakarta event uses `Asia/Jakarta`; a Makassar event uses `Asia/Makassar`; events elsewhere use their own local timezone. Display times in the venue's timezone and identify it when ambiguity is possible. For all-day events, show date(s), not a fake midnight time.

A selected calendar day returns events where the event's local date range overlaps that day. Test month boundaries, multi-day events, daylight/timezone conversions, events ending at midnight, and events with no end time.

### 5.3 Filters and search

Required filters:

- Date: Today, Tomorrow, This weekend, This week, This month, Custom range.
- Geography: Bali, Indonesia; within Bali, area/regency where available.
- Category: Culture, Music, Food & Drink, Art, Nature, Sports, Community, Family, Nightlife, Markets/Shopping, Other.
- Price: Free, Paid, Donation, Not stated.
- Status: hide cancelled/completed by default; allow an explicit status view when useful.

Search title, description, venue, place/area and category. Filtering must update both Agenda and Calendar views consistently. Filters must be linkable via query parameters so a date/category result can be shared.

### 5.4 Event card

Every card should make the essential facts scannable: date, time, title, category, venue/area, price label and status. Use a raised dark-enamel surface with ivory text, a clear image and restrained brass trim. A small detachable date stub may use the paper accent, but the whole card must not become a cream panel. The notch/perforation is decoration only. Use a real button/link target with an accessible name.

### 5.5 Event detail

Include:

- Title, category and current event status.
- Date/time with venue-local timezone.
- Venue and location/area; map link only when coordinates or official location URL are verified.
- Price and currency, or “Price not stated”.
- Description and useful visitor notes.
- Organizer name and official source link.
- `Last checked` or `Updated` date where useful.
- Share link and “More events nearby/on this date”.

Never invent opening hours, ticket availability, age limits, dress codes or price. If the source does not state a fact, omit it or say “Not stated”.

### 5.6 Event status and freshness

Separate editorial publication state from real-world event status:

- Publication: `draft`, `needs_review`, `published`, `archived`.
- Event: `scheduled`, `postponed`, `cancelled`, `sold_out`, `completed`.

Only published, non-sample events appear publicly. A scheduled event whose end time has passed is removed from upcoming lists and moves to the archive; do not automatically label it cancelled or completed unless the rule is clear. The owner must re-check events with stale sources. Admin dashboard should show events whose `last_verified_at` is older than a configurable threshold (default 7 days for near-term events, 30 days for future events; owner may adjust). Do not automatically mark them verified.

### 5.7 Mobile event discovery behavior

On phones, Agenda is the default. Keep date range, a compact date strip, filters and chronological event cards in one readable column. The Calendar switch remains available; a selected date reveals its events below the month grid, not in a narrow side panel. Filter sheets must preserve state, focus and scroll position. Event Detail uses the order in `docs/MOBILE-DESIGN.md`, with official-source actions and verification freshness visible without scrolling through decorative content.

## 6. Stories and videos

Stories add local context, guides, interviews and explainers. Keep them editorial and sourced. Videos are link-first: show thumbnail and source attribution; load an external embed only after the visitor deliberately opens/plays it. Do not autoplay audio or video. No continuous marquee is required. Use static horizontal swipe on phone.

## 7. Owner console

The admin should be calm, fast and easy for one owner. It may reuse the dark-enamel and restrained brass design tokens, but must prioritize editing tasks over decorative analytics; the public-site cinematic hero styling should not be copied wholesale into admin screens.

Primary modules:

- Overview: items needing attention, stale events, upcoming featured items, recent submissions.
- Events: add/edit, duplicate, publish/unpublish, postpone/cancel/mark sold out/complete, verify source, set featured priority, multi-day event controls.
- Calendar preview: preview exactly what visitors see at a chosen date and language.
- Stories and videos: editorial CRUD and media credits.
- Media library: alt text, language, attribution/license, crop metadata.
- Contact messages: read, mark handled, delete under retention policy.
- Hero control: pin a featured event, choose a visual treatment, schedule spotlight dates, preview mobile/desktop.
- Site settings: languages, public contact links, social URLs, privacy/credits, feature flags.
- Services (disabled until enabled): descriptions, prices, inclusions, validity notes and external contact CTA.
- System: deployment status, last build, backup status, stale verification list and security notices.

No code editor, no deploy token UI, no draggable 3D dashboard requirement. Keep admin navigation conventional and keyboard accessible.

## 8. Services and price catalogue (later)

The services page is a catalogue, not a checkout. Each offer can contain title, description, category, starting price or fixed price, currency, price basis (`per_person`, `per_vehicle`, `per_group`, `per_day`, `fixed`, `quote`), what's included/excluded, validity date, notes and external contact CTA. Clearly state that prices are indicative where appropriate and that arrangements are confirmed manually. No cart, booking slots, payment gateway, deposit, or transactional collection.

Create the minimal schema early if it is cheap, but keep routes and navigation hidden until the owner supplies real information and enables the feature.

## 9. Visual design

Use Island Field Journal — Dark Edition in `docs/DESIGN.md`. The public site should feel like a premium cinematic travel journal, not a dashboard template. Use near-black/night-jungle surfaces, dark enamel panels, ivory editorial typography, restrained brass/gold accents, subtle topographic details and carefully cropped Bali photography. Parchment is limited to small ticket/date accents; it is not a page background or main event-card surface.

Use neo-skeuomorphic depth to clarify physical interaction (raised/pressed/selected). Do not apply neumorphism indiscriminately. Text and event facts stay high contrast and untextured.

## 10. Navigation and contact

Use a conventional accessible primary navigation with Events first. On mobile, use the labelled bottom navigation described in `docs/MOBILE-DESIGN.md` plus a compact menu button that opens an accessible full-height panel/sheet with visible navigation labels. The bottom bar must respect device safe areas and reserve page space so it never overlays the last content. Contact channels can include WhatsApp, WeChat, LINE and Telegram when the owner has supplied verified IDs. Provide plain text links and a WeChat ID/QR fallback. Do not assume any channel works in mainland China; label this best-effort and keep the website usable without them.

## 11. Privacy and analytics

No tracking cookies or third-party analytics are required at launch. Use aggregated first-party metrics only: daily page views, event detail opens, category selections and language/device class. Do not label a metric “unique visitors” unless a privacy-reviewed design actually measures it. Do not store raw IP addresses. Contact messages contain personal data and need access controls and a retention/deletion policy. No newsletter collection until a sending plan exists.

## 12. Accessibility and resilience

All event data is readable without animation and remains accessible if JS fails. Use semantic headings, links and buttons; keyboard navigation; focus management in calendar panels/dialogs; Escape to close; no color-only status; screen-reader announcements for month/filter changes; minimum touch target 44×44 px (48×48 preferred for calendar dates); contrast WCAG 2.2 AA; and full reduced-motion behavior.

No animation may delay event content. If an image or source API fails, show the event text and source link. If Supabase is unavailable, show the last successfully generated static event content and its update timestamp rather than a blank page.
