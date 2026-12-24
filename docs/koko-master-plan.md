# Koko Traveling — V2 implementation plan

**Goal:** Build an event-first bilingual Bali/Indonesia discovery website with a tactile editorial identity, a genuinely usable calendar/agenda, a secure one-owner console, and optional cinematic motion. Services and prices can be enabled later; all arrangements remain manual outside the website.

**Budget:** Absolute US$0. No paid services, domains, APIs, trials or cards. Simplify rather than spend.

**Target architecture:** Astro static output + TypeScript + selective React islands; Cloudflare Workers Static Assets + small Worker API/Cron; Supabase Free Postgres/Auth/Storage; private GitHub repository and GitHub Actions. Existing `workers.dev` endpoint must be inspected before any deployment overwrites it.

## Global constraints

- The event product is the first thing visitors see. No forced intro, scroll lock or blocking consent screen.
- Launch languages: English `/en/` and Simplified Chinese `/zh/` (`zh-Hans`). Traditional Chinese `/zh-tw/` (`zh-Hant`) after launch.
- Bali is the main coverage area; event listings may include other Indonesian provinces. Store each event's venue timezone. Default Bali timezone: `Asia/Makassar`.
- Public content is statically generated where practical. Critical event information must be in HTML and not depend on client-side JavaScript for first paint.
- Supabase RLS and SQL grants are both required on every exposed table. Admin writes require the owner allowlist and MFA AAL2.
- No `service_role` key in the browser. Never trust a claimed user ID from a request body.
- No raw IP address in the application database. Analytics are aggregate only; do not call a count “unique visitors” without a suitable privacy-reviewed method.
- Use the Island Field Journal — Dark Edition. Near-black/night-jungle is the dominant canvas; use ivory type, dark raised enamel panels and restrained brass/gold. Use the dark-theme reference for styling and the first concept reference for homepage content order only. Tactile details must never harm contrast or usability.
- Motion is optional enhancement. Respect reduced motion, Save-Data, hidden tabs and low-memory devices.
- No AI feature is required for launch. AI may never auto-publish. Do not send contact messages or personal data to AI.
- No online booking, payment, checkout, deposits, visitor accounts, comments or newsletter list.
- No paid China fix. China reachability must be tested and reported as best-effort under $0.
- V1 files in `docs/archive/v1/` and `mockups/v1-reference/` are historical only.

## File structure target

```text
AGENTS.md
STATUS.md
README-START-HERE.md
wrangler.jsonc
astro.config.mjs
package.json
package-lock.json
biome.json
src/
  pages/en/...
  pages/zh/...
  components/{hero,events,calendar,agenda,stories,videos,navigation,motion}/
  admin/{pages,components,editors}/
  config/site.ts
  lib/{i18n,events,dates,timezone,seo,validation}/
  styles/{tokens.css,global.css,components.css}
worker/
  index.ts
  api/{health,publish,contact,metrics}.ts
  scheduled.ts
supabase/
  migrations/*.sql
  tests/*.test.sql
scripts/
  check-docs.mjs
  check-i18n.mjs
  check-samples.mjs
  check-event-data.mjs
  check-licenses.mjs
.github/workflows/
  ci.yml
  deploy.yml
  backup.yml
tests/
  unit/
  e2e/
public/
  hero/
  fonts/
  textures/
  images/
docs/
  DECISIONS.md
  UNVERIFIED.md
  DESIGN.md
  koko-design.md
  DATA-MODEL.md
  SECURITY.md
  DEPLOYMENT.md
  PHASE-PROMPTS.md
  china-test.md
  runbook.md
  OWNER-GUIDE.md
```

File names may change if the implementation is clearer, but the responsibilities and security boundaries must remain.

## Review focus / failure modes

1. **Event trust:** a visitor sees a stale, cancelled or invented event. Expected: visible status, source and verification timestamp; stale items are flagged in admin; no unverified samples in production.
2. **Calendar ambiguity:** month/date selection, multi-day events or timezone conversions are wrong. Expected: venue-local time, correct day overlap, Agenda fallback on mobile, tests for month/year boundaries and multi-day events.
3. **Hero friction:** repeat visitors are forced through the same intro. Expected: event information appears immediately; cinematic intro is optional and can be skipped.
4. **RLS bypass:** owner UI hides controls but API/database allows another user. Expected: anon/non-owner/owner AAL1/owner AAL2 tests for every sensitive table and endpoint.
5. **Deployment overwrite:** the existing Worker is accidentally replaced. Expected: inspect and export/record current configuration, confirm intended target and rollback before first deploy.
6. **Static freshness:** calendar/hero continue to show old dates. Expected: publication-triggered rebuild plus a daily scheduled rebuild, build timestamp and last-good fallback.
7. **China or external asset failure:** Google-hosted fonts/maps/video scripts fail. Expected: local fonts/assets, readable event data, link fallback and real mainland test report.
8. **Motion performance:** animations delay event content or drain phone battery. Expected: event data first, reduced-motion/static paths, no mandatory WebGL, measured performance.
9. **Incomplete backup:** database restores but images/posters are missing. Expected: backup and restore both Postgres and Storage objects.
10. **Zero-cost drift:** a free tier or trial starts billing. Expected: no paid activation, verify quotas, and alert before any billing decision.

---

## Phase 0 — specification and environment verification

**Branch:** `phase/0-spec-v2`  
**Goal:** remove ambiguity and inspect the existing deployment without changing production.

### Task 0.1 — validate the V2 document set

- [x] Create `scripts/check-docs.mjs` that verifies active specification files exist, `STATUS.md` has phase/task/branch/next, and archive documents are not referenced as current instructions. (23 Dec 2026: `scripts/check-docs.mjs`, run by `npm run check:docs`, `npm run verify` and CI.)
- [x] Test missing-file and malformed-status failures. (23 Dec 2026: `tests/unit/check-docs.test.ts`.)
- [x] Ensure only one active definition exists for each decision. (23 Dec 2026: `docs/DECISIONS.md` is the single decision record; a quick review found no duplicate active decision list.)

### Task 0.2 — inspect the existing Cloudflare Worker

- [ ] Owner opens Cloudflare dashboard or runs Wrangler locally.
- [ ] Record account label, Worker name, `workers.dev` hostname, asset binding status, route names, `wrangler` config location, compatibility date, Cron Trigger existence and deployment mechanism. Do not copy secret values.
- [ ] Inspect deployment history and decide whether this Worker can safely become the Koko V2 host or a new Worker is required.
- [ ] Confirm rollback/export method before a deployment action.

### Task 0.3 — verify free-tier limits and dependencies

- [ ] Check Cloudflare Workers Static Assets and Worker API quotas, Cron Trigger limit, GitHub Actions allowance for the actual private repository, Supabase Free database/storage/egress/pause behavior, backup capabilities and TOTP availability.
- [ ] Record official URL, access date and plan-specific status in `docs/UNVERIFIED.md`.
- [ ] Check which features require a payment method even when their quota is nominally free. Do not activate them.
- [ ] Confirm no paid domain, paid China feature or AI API is needed.

### Task 0.4 — owner account security prerequisites

- [ ] Owner enables MFA on GitHub, Cloudflare and Supabase accounts.
- [ ] Owner confirms these settings are enabled without sending codes or secrets to the agent.
- [ ] Confirm recovery methods are available and stored safely offline.

**Phase 0 gate:** owner approves V2 decisions and visual direction; existing Worker configuration is documented; free-tier unknowns are listed; account MFA is confirmed. No application source code required yet.

---

## Phase 1 — scaffold and platform foundation

**Branch:** `phase/1-scaffold`  
**Goal:** empty static site and small Worker API run locally and on a non-destructive preview.

### Task 1.1 — repository, quality gates and CI

- [x] Create lockfile, TypeScript strict settings, Biome/lint, typecheck, unit-test and build scripts. (22 Dec 2026: `package-lock.json`, strict Astro + worker tsconfig, Biome 2.6.11, Vitest 5.1.2, `npm run verify`.)
- [x] Add Gitleaks, OSV Scanner and a static-analysis tool to CI. (gitleaks v8.30.1 container, OSV Scanner action v2.8.0, Biome lint; `.github/workflows/ci.yml`. First Actions run not yet observed.)
- [ ] Configure branch protection/pull request checks where available on the free plan; verify actual private-repo features. (Owner action in GitHub repository settings; not changed by the agent.)
- [x] Test that a fake secret is caught by the scanner without committing an actual credential. (`scripts/test-secret-scan.sh`: gitleaks detected the synthetic token; repo scan found no leaks.)

### Task 1.2 — Astro static app and i18n foundation

- [x] Create static Astro project with TypeScript and only the minimum React integration. (Astro 7.5.3, TypeScript 6.0.3 strict; no React integration added because Phase 1 has no interactive island.)
- [x] Set `output: 'static'` unless a specific, documented route requires SSR. (`output: 'static'`, no adapter, `build.inlineStylesheets: 'never'`.)
- [x] Create `/en/` and `/zh/` route skeletons, shared dictionaries, hreflang, canonical and language-switch behavior. (`src/pages/en/`, `src/pages/zh/`, `src/i18n/{en,zh}.json`, hreflang en/zh-Hans/x-default, canonical, language links.)
- [x] `/` should resolve to English in a way that preserves a plain link/fallback when JavaScript is disabled. (Static `index.html` meta refresh plus plain `<a>` links; no JavaScript.)
- [x] Add `scripts/check-i18n.mjs`: fail if a public UI key exists in English but has no Chinese value or an explicit fallback rule. (21 keys; tests cover missing, empty, invalid fallback and unknown key.)

### Task 1.3 — Worker Static Assets and safe preview deploy

- [x] Create `wrangler.jsonc` using the current official static assets binding syntax and a small Worker entrypoint. (`name: koko-v2-preview`, `main: worker/index.ts`, `compatibility_date: 2026-12-22`, `assets.directory: ./dist`, `assets.binding: ASSETS`, `run_worker_first: ["/api/*"]`, `not_found_handling: "404-page"`; `wrangler deploy --dry-run` passed.)
- [x] Serve Astro `dist/` through the `ASSETS` binding and route only `/api/*` to Worker handlers. (`wrangler dev`: static `/en/`, `/zh/`, `/`, 404 page did not invoke Worker code; `/api/*` did.)
- [x] Add `/api/health` with no secrets or account details. (GET/HEAD 200 JSON `{status, service, version}`; 405 for other methods; strict API headers.)
- [x] Add security headers/CSP based on actual built output, not a copied permissive template. (`public/_headers` CSP for static responses; `worker/lib/http.ts` for API; verified with `wrangler dev` curl.)
- [ ] Deploy to a separate preview Worker or preview environment; do not overwrite the owner's existing endpoint without explicit confirmation. (Not performed: no Cloudflare credentials on the build machine. Workflow ready in `.github/workflows/deploy.yml`; owner adds `preview` environment secrets — `docs/DEPLOYMENT.md`.)
- [x] Verify a static request does not invoke Worker code unnecessarily. (`wrangler dev` log on 22 Dec 2026 showed `worker_fetch` only for API requests.)

### Task 1.4 — Supabase project and baseline security

- [x] Create SQL migrations and private schema for the owner allowlist. (5 migrations in `supabase/migrations/`; applied to local Supabase Postgres 17; not yet applied to the Singapore project.)
- [x] Establish explicit schema/table grants, RLS and storage policies. (Explicit revokes/grants, RLS on all 11 public tables, private `media` bucket policies.)
- [x] Use published-content public SELECT only; owner mutation requires allowlist + AAL2. (Verified by 85 pgTAP assertions for anon, non-owner, owner AAL1, owner AAL2 and service_role.)
- [x] Seed the owner UUID manually after the account is created; no public self-enrolment. (No owner UUID seeded; `app_private.admin_users` is empty by design.)
- [x] Add initial `supabase test db` tests for anon, non-owner, owner AAL1 and owner AAL2. (`supabase/tests/010_rls_and_grants.test.sql`, 85 assertions pass via `scripts/db/local-test.sh`. Full `supabase test db` was not run on this machine because `supabase start` failed under Kiri — see `docs/UNVERIFIED.md`.)

### Task 1.5 — build and deploy workflow

- [x] Add GitHub Action for pull-request validation and a protected deploy workflow. (`ci.yml` + `deploy.yml` with environment `preview`, manual dispatch and `koko-v2-preview` target guard; first Actions run pending push.)
- [ ] Deploy static assets/Worker with Wrangler using a narrowly scoped Cloudflare API token stored as a GitHub secret. (Workflow ready; token + secret setup is an owner action — `docs/DEPLOYMENT.md`.)
- [x] Store no GitHub or Cloudflare deploy token in the browser or Supabase tables. (No token in browser code, Supabase or the repository; only GitHub secret references.)
- [x] Verify a deliberately failing test prevents deployment. (Local: a deliberate failing unit test made `npm run verify` exit 1; `deploy.yml` deploy job needs the `ci.yml` validation job. Actions run itself pending.)

### Task 1.6 — operational baseline

- [ ] Add worker error logging with redaction, uptime/health check and a simple owner notification path. (Done: redacted logging in `worker/lib/log.ts`, `/api/health`, `scripts/check-health.mjs`. Pending: owner notification path — no bot token configured or approved.)
- [x] Add backup scripts for Postgres logical dump and Storage object listing/download. Backup both database and Storage contents. (`scripts/backup-db.sh`, `scripts/restore-db.sh`, `scripts/backup-storage.mjs`, `scripts/restore-storage.mjs`.)
- [x] Document that GitHub Actions artifacts have retention limits and are not a permanent archive. Define monthly owner download to an offline/local destination. (`docs/runbook.md` sections 5–6, `docs/OWNER-GUIDE.md`.)
- [x] Test restoring database + sample media object into a scratch project or local stack. (22 Dec 2026 local scratch demo: DB restore counts matched; Storage backup/restore verified against a local Storage API test double in unit tests; hosted Storage restore not yet performed.)
- [x] Do not add artificial keepalive writes to defeat Supabase free-tier inactivity pausing. (Worker `scheduled` handler is a no-op; no database heartbeat.)

**Phase 1 gate:** safe preview is live, static assets and Worker API work, CI is green, RLS tests pass, security headers are verified, and database + Storage backup/restore procedure is demonstrated. (Status 22 Dec 2026: local gate checks pass; remote preview, CI run and owner secret setup remain — see `STATUS.md`.)

---

## Phase 2 — Island Field Journal — Dark Edition visual system

**Branch:** `phase/2-design-system`  
**Goal:** produce a coherent, accessible and responsive interface before wiring real content.

### Task 2.1 — tokens and typography

- [x] Implement tokens from `docs/DESIGN.md` with CSS variables. (24 Dec 2026: `src/styles/tokens.css`; `--muted-400` adjusted to `#B0B4A7`, copper text restricted to night surfaces, status tokens added.)
- [x] Self-host approved fonts and include their license files, or use system fallbacks. (24 Dec 2026: Fraunces, Manrope and IBM Plex Mono WOFF2 in `public/fonts/`; OFL files in `public/fonts/licenses/`; Chinese uses the system CJK stack.)
- [x] Implement dark enamel, subtle brushed-brass details, restrained topographic engraving and high-quality dark overlays over photography. Parchment is a minor ticket/label accent only; do not create a cream page canvas or large cream event panels. (24 Dec 2026: tokens, CSS surface layers, `public/textures/topo-contours.svg`, paper date stubs; photo surfaces are marked placeholders until licensed media exists.)
- [x] Verify WCAG 2.2 AA contrast across default, hover, focus, selected, disabled and status states. (24 Dec 2026: `tests/unit/design-tokens.test.ts` checks contrast, no hard-coded colours, no `backdrop-filter`, no inline styles; 35 unit tests pass.)

### Task 2.2 — reusable components

- [x] Buttons: raised/pressed tactile states with visible keyboard focus. (24 Dec 2026: `src/components/ui/Button.astro`; variants primary, secondary, copper, quiet, selected, disabled, icon.)
- [x] Category stamps and status tags: text labels, not color-only. (24 Dec 2026: `CategoryStamp.astro`, `StatusTag.astro`; every status has text plus a symbol.)
- [x] Ticket-style event card with date stub and clear tap target. (24 Dec 2026: `EventCard.astro`, `DateStub.astro`; whole card is one link with focus ring and 44 px target.)
- [x] Navigation responsive and accessible; Events first. (24 Dec 2026: `SiteHeader.astro`, `LangSwitch.astro`, `BottomNav.astro`, `MenuPanel.astro`; labeled controls, safe-area padding, Events first.)
- [x] Calendar date tile, selected-day panel, agenda item, empty state and filter controls. (24 Dec 2026: `CalendarMonth.astro`, `SelectedDayPanel.astro`, `AgendaItem.astro`, `EmptyState.astro`, `FilterControls.astro`, `DateRail.astro`.)
- [x] Components must remain understandable with CSS animation disabled. (24 Dec 2026: information is static HTML/CSS; transitions are limited to feedback and respect reduced motion.)

### Task 2.3 — `/styleguide` and design references

- [x] Build `/styleguide` with materials, tokens, type, controls, event cards and calendar states in both launch languages. (24 Dec 2026: `/en/styleguide/`, `/zh/styleguide/`, `/styleguide/` redirect; clearly marked sample content; noindex.)
- [x] Use `mockups/v2-selected-design/02-dark-visual-theme-reference.png` for visual skin, `01-content-layout-reference.png` for desktop homepage content composition only, and `03-mobile-layout-reference.png` for phone screen composition. Follow `docs/MOBILE-DESIGN.md` for actual mobile behavior. Do not use `mockups/archive/v2-low-fidelity-wireframe/` as a design reference. (24 Dec 2026: screen previews follow these roles; no archived wireframes used.)
- [x] Implement mobile header/bottom navigation, Home, Events/Agenda, Calendar, Event Detail and Menu responsive variants. (24 Dec 2026: responsive previews in `StyleguideScreens.astro`; at ≤600 px the phone composition is used with compact header and bottom navigation.)
- [x] Capture 360, 390, 430, 820, 1024, 1280 and 1920 px screenshots; include phone landscape 844×390. (24 Dec 2026: `docs/screenshots/phase-2/`; full-page styleguide EN at all widths, ZH at 390/1280/844×390, and five screen previews in EN and ZH at 360/390/430/844×390.)

**Phase 2 gate:** styleguide passes contrast and responsive checks; owner approves desktop and mobile screenshots for the Island Field Journal — Dark Edition direction before page construction continues. (Status 24 Dec 2026: implementation complete on `phase/2-design-system`; `npm run verify` passes; waiting for owner approval.)

---

## Phase 3 — event platform and owner console

**Branch:** `phase/3-event-platform`  
**Goal:** the core event discovery product works with real, owner-verified content.

### Task 3.1 — schema, seeds and policies

- [ ] Implement tables in `docs/DATA-MODEL.md`: places, categories, events, event-category map, stories, videos, media assets, services (disabled), contact messages, daily metrics, admin audit and private owner allowlist.
- [ ] Add constraints, indexes, enums/check constraints, migration comments and deterministic category seed data.
- [ ] Add RLS/grant tests for every exposed table and storage bucket.
- [ ] No production sample rows. Preview samples must be explicitly tagged.

### Task 3.2 — event admin editor and verification workflow

- [ ] Admin can create/edit draft events, select place/category/price/status, set local timezone and source, verify source and save `last_verified_at`.
- [ ] Admin can publish/unpublish, postpone, cancel, mark sold out or complete. Preserve publication state separately from event status.
- [ ] Require source URL or owner-authored source note and verification before first publication.
- [ ] Add stale-event queue (7-day threshold for near-term events, 30-day threshold for distant events; thresholds configurable after owner review).
- [ ] Multi-day events and local timezone behavior tested.

### Task 3.3 — public event detail and list pages

- [ ] Implement event listing and detail pages in EN and zh-Hans, statically generated from public published content.
- [ ] Add SEO title/description, canonical, hreflang, Event structured data only when fields are valid, breadcrumbs and sitemap.
- [ ] Display date/time in venue timezone, status, price label, venue/area, source and freshness.
- [ ] A missing Chinese translation uses marked English fallback; never blank space.

### Task 3.4 — Calendar and Agenda

- [ ] Calendar month grid Monday-first; count markers only where events overlap the local day.
- [ ] Agenda view; default on phone. Calendar view accessible via an explicit switch.
- [ ] Date selection, filters and month navigation update URL query parameters for shareable filtered views.
- [ ] Desktop/tablet may show selected-day panel beside calendar; phone shows events below the compact calendar, never in a squeezed side panel.
- [ ] Mobile date strip, filter sheet, event cards and selected-day result follow `docs/MOBILE-DESIGN.md`; test 360 px width and touch targets.
- [ ] Test multi-day overlaps, month/year boundary, all-day events, missing end time and timezone conversions.

### Task 3.5 — owner authentication and admin shell

- [ ] Implement Supabase password + mandatory TOTP enrollment/challenge flow.
- [ ] Enforce owner allowlist and AAL2 in Worker/admin endpoints and database RLS.
- [ ] Remove day-prefix password mechanism.
- [ ] Add safe login errors, rate limiting/abuse mitigation that works under free limits, session expiry and account recovery instructions.
- [ ] Test direct access to every admin route/API as anon, non-owner and owner AAL1.

### Task 3.6 — stories, videos and media library

- [ ] CRUD for bilingual stories and video links.
- [ ] Media library records alt text, creator/source, license and use rights.
- [ ] External video embed loads only after click; no autoplay.
- [ ] Add image optimization, sizes, responsive sources and alt-text checks.

### Task 3.7 — contact, privacy and aggregate metrics

- [ ] Contact form with server-side validation, honeypot and abuse controls; send minimal Telegram alert only if the owner has configured the bot secret.
- [ ] Admin can view/mark/delete messages under the approved retention policy.
- [ ] Daily aggregate counters; no raw IP or unique-visitor claim.
- [ ] Privacy page accurately describes app analytics and third-party infrastructure processing.
- [ ] No newsletter collection at launch.

### Task 3.8 — homepage assembly and feature switches

- [ ] Homepage order: cinematic headline-left hero + featured-event panel + functional date rail; category strip; 3-card Up Next row; calendar/agenda preview; region discovery; stories/videos; contact/about. Match the first content reference while using the dark visual tokens.
- [ ] Services route remains disabled while no real service content exists.
- [ ] Add hero editor settings: pinned event, editorial spotlight window, selected photo/visual treatment and preview. The published event facts remain the source of truth; the dark theme is consistent across visual variants.
- [ ] No fake counters or placeholder public content.

**Phase 3 gate:** owner can create, verify, publish, update and cancel an event; public event HTML displays correctly in both languages; calendar and agenda agree; unauthorized roles cannot mutate data; real-device event usability is checked.

---

## Phase 4 — hero, calendar interaction and motion

**Branch:** `phase/4-motion`  
**Goal:** make the site feel special without making event discovery slower or less accessible.

### Task 4.1 — dynamic hero composition

- [ ] Implement priority rules: owner-pinned event; today's verified event; nearest upcoming verified event; editor's pick/empty-state fallback. The featured-event panel stays in the right-hand hero zone on wide desktop and stacks accessibly on smaller screens.
- [ ] Implement Bali/Indonesia and Today/Weekend/Month shortcuts.
- [ ] Add a daily visual variant, but do not randomize event facts on refresh.
- [ ] Show a real update/last-checked time; do not label cached static content “live”.
- [ ] Hero content appears before any optional motion asset loads.

### Task 4.2 — optional cinematic intro

- [ ] Build optional “Take the scenic intro” action; “Skip” always works and event content remains accessible.
- [ ] Use a bounded canvas/image-sequence engine only if the film exists and measurements justify it. Otherwise use the still/illustrated version.
- [ ] Progressive frame loading, bounded LRU decoded-memory cache, close evicted `ImageBitmap`s, limited concurrent decoding and off-screen pause.
- [ ] Never preload all frames. Do not use a hard-coded aggregate file-size target as the only performance metric; measure download and decoded memory separately.
- [ ] Reduced-motion, Save-Data, low-memory and JS-failure paths use static art.

### Task 4.3 — calendar motion and tactile feedback

- [ ] Subtle calendar month transition and selected-date feedback.
- [ ] Filter changes animate only a small state marker/list transition; preserve scroll/focus.
- [ ] Event card hover/pressed states use transform/shadow only; no blur filters.
- [ ] Screen reader announces month/date/filter result changes.

### Task 4.4 — cartographic motif and optional scooter character

- [ ] Add topographic line details as SVG/CSS decoration without implying real routes.
- [ ] Optional original scooter/rider motif as a small animated marker; not a required full-page scroll story.
- [ ] Pause off-screen/hidden tab; reduced motion uses a static pose.

### Task 4.5 — motion governance

- [ ] One prominent auto-moving element at a time.
- [ ] No autoplay audio, infinite marquee or automatic event-carousel rotation.
- [ ] Measure CPU, memory, transfer and battery behavior on a mid-range phone. Use device capability/network preferences to turn off optional effects.

**Phase 4 gate:** event information is immediately usable; optional intro is skippable; reduced motion is fully functional; no blank frame or scroll hijack; performance budget is met on an agreed mid-range phone test profile.

---

## Phase 5 — test, security and performance hardening

**Branch:** `phase/5-test`  
**Goal:** independent review before production.

### Task 5.1 — responsive, i18n and accessibility matrix

- [ ] Every public route and key event/calendar state at 360, 375, 390, 414, 430, 820, 1024, 1280, 1920 and phone landscape 844×390.
- [ ] Capture Home, Events/Agenda, Calendar, Event Detail and Menu at 360, 390 and 430 px; compare to `03-mobile-layout-reference.png` and `docs/MOBILE-DESIGN.md`.
- [ ] Test both launch languages and long Chinese event names.
- [ ] Keyboard-only; screen reader; focus management; Escape close; labels; contrast; reduced motion.
- [ ] Event calendar mobile usability and Agenda default checked by owner on a real phone.
- [ ] Bottom navigation safe-area behavior, phone menu/focus handling and non-obscured last-content states checked on a real phone.

### Task 5.2 — security review

- [ ] Run Gitleaks, OSV Scanner, static analysis and dependency audit.
- [ ] Test all RLS/grant combinations: anonymous, non-owner, owner AAL1 and owner AAL2.
- [ ] Verify service-role key is absent from browser bundles and repository.
- [ ] Review CSP, CSRF, CORS, contact endpoint, storage permissions and admin audit log.
- [ ] Review GitHub dispatch token permissions and Cloudflare secrets.

### Task 5.3 — performance and resilience

- [ ] Lighthouse mobile and Web Vitals record; don't chase scores by hiding functionality.
- [ ] Cold start, slow 4G, Save-Data, JS disabled, Supabase outage and image failure tests.
- [ ] Confirm old static content remains usable when Supabase is down.
- [ ] Confirm failed build does not replace last good deployment.
- [ ] Verify backup and restore for database plus Storage objects.

### Task 5.4 — independent audit

- [ ] Use a reviewer agent/model different from the primary implementer.
- [ ] Reviewer receives source, tests and risk list, not builder conclusions alone.
- [ ] No open high-severity issue at the gate. Any accepted medium/low issue must have owner approval and mitigation.

**Phase 5 gate:** tests pass; independent audit has no open high issue; restore test and real-device checks complete; owner approves screenshots and behavior.

---

## Phase 6 — launch and operations

**Branch:** `phase/6-launch`  
**Goal:** deploy deliberately and teach the owner how to operate it.

### Task 6.1 — mainland China and external dependency check

- [ ] Test the actual `workers.dev` host from mainland China if a tester is available. Record location, network, date, DNS/connect/TLS/TTFB/page result and screenshots.
- [ ] Test EN/zh, event listing, CSS/fonts/images, contact form and video link fallback.
- [ ] Do not spend money on a domain or China Network. If access fails, document the limitation and keep global accessibility usable.

### Task 6.2 — production launch

- [ ] Owner confirms the correct Worker and deployment target.
- [ ] Confirm Cloudflare and GitHub secrets are present without printing values.
- [ ] Production build fails when any sample/placeholder event or unlicensed asset exists.
- [ ] Owner creates, verifies, publishes, edits, postpones/cancels and unpublishes one real event.
- [ ] Confirm homepage highlight and calendar update after the build.
- [ ] Perform rollback rehearsal and restore from database + Storage backup.

### Task 6.3 — owner runbook and handoff

- [ ] Complete `docs/OWNER-GUIDE.md` with screenshots and exact admin paths.
- [ ] Complete `docs/runbook.md` for deploy failure, Worker rollback, Supabase pause, backup/restore, MFA recovery and contact message retention.
- [ ] Owner demonstrates basic operation without a coding agent.

**Phase 6 gate:** live website works; owner can independently manage events; backup/restore and rollback have been demonstrated; China report is recorded even if result is not a pass.

---

## After launch

### Phase 7 — Traditional Chinese (`phase/7-zh-tw`)

Add `/zh-tw/` with `zh-Hant`, Taiwan wording glossary, owner-approved translations, hreflang and QA for Traditional Chinese strings. OpenCC may be used as a draft conversion only; never assume conversion is publication-ready.

### Phase 8 — Services and price catalogue (`phase/8-services`)

Enable the prebuilt services model and route only after the owner supplies real service descriptions, price rules, inclusions/exclusions and validity notes. CTA links to manual contact only. No booking or payment features.

### Phase 9 — Event-source research assistant (`phase/9-event-research`, optional)

Only research source discovery if it can be done within a genuinely free allowance and does not scrape against terms. Maximum source list is owner-approved. AI or automation writes `needs_review` drafts only, with source URL, checked time and extracted facts. Owner verifies and publishes. If free usage, data handling or source rights are uncertain, keep this as a manual workflow.

## Self-review checklist

- Does the first screen show actual upcoming event information without requiring motion or a click?
- Can a visitor understand the calendar in under a few seconds?
- Does Agenda work well at phone width?
- Are venue-local timezones correct for Bali and other Indonesian provinces?
- Can stale/cancelled events be detected and corrected?
- Is the visual identity tactile and memorable without reducing readability?
- Does no-JS/reduced-motion behavior preserve all event information?
- Can the owner securely publish content without the coding agent?
- Are database AND media backups restorable?
- Is every deployment and dependency truly $0?
