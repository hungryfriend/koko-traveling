# Koko Traveling Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. One git branch per phase. Update `STATUS.md` at the start and end of every task.

**Goal:** Build Koko Traveling, a personal Bali travel blog (English main, Simplified Chinese second) with a scroll-played film hero, a trail-and-scooter content page, and an owner-only animated 3D-look console, all on free tiers.

**Architecture:** Static Astro site with React islands. Publishing in the admin triggers a batched Cloudflare Pages rebuild, so public pages never wait on the database. A few Pages Functions handle forms, analytics counters and the admin API. Supabase Free holds data, auth and storage, with row level security on every table. GitHub Actions run the daily and weekly jobs.

**Tech Stack:** Astro, TypeScript, React islands, Tailwind, GSAP ScrollTrigger, Lenis, Cloudflare Pages and Functions, Supabase (Postgres, Auth, Storage), Cloudflare Turnstile, Cloudflare Workers AI (free models), `cobe`, three.js (few widgets), react-grid-layout, OpenCC (after launch), Playwright, Vitest.

**Spec:** `docs/koko-design.md` (read it first; section numbers below point into it). Look at `mockups/` for the intended look.

## Global Constraints

Copied from the design doc and AGENTS.md. Every task includes them.

- Free tiers only, no card, one owner, no paid service. Only paid exception: a domain, and only if the China test fails (design 9.1, 9.2).
- Mobile and tablet first in every task. Check widths 360, 390, 820, 1024, 1280, 1920 and phone landscape 844 x 390, in English and Chinese.
- English at `/en/`, Simplified Chinese at `/zh/` (`zh-Hans`), `hreflang` with `x-default`. Every public string exists in both languages. `/zh-tw/` is reserved for after launch.
- No `backdrop-filter`, no `mix-blend-mode`, no heavy blur on the public site. Glass is allowed only in `/admin`, with a solid fallback on phones and unsupported browsers.
- Never use `video.currentTime` scrubbing. The hero is a canvas image sequence.
- No WebSockets, SSE or Durable Objects. Console data is polled every 30 to 60 s.
- No IP address stored anywhere. Use `request.cf.country` and `request.cf.region` only. Raw `visits` rows roll up into `visits_daily` and are deleted after 90 days.
- No secret in git, in the browser bundle, or in chat. Keys live in Cloudflare and GitHub secret stores.
- No lorem ipsum, no stock placeholder. Stand-ins are visibly labelled and block production builds.
- Never auto-publish. AI output is always `pending` or `machine_draft` until the owner approves. Only public text goes to any AI. No contact data or emails ever.
- Public site is plain and light: no purple gradients, no glass cards, no three-equal-icon-card rows, no emoji icons, no centered hero with two buttons.
- Banned words in copy: the AI-sounding list in `AGENTS.md`.
- One git branch per phase: `phase/0-spec` to `phase/6-deploy`, then `phase/7-zh-tw`, `phase/8-ai-discovery`, `phase/9-change-request`. Merge to `main` by pull request only after the phase gate shows evidence.

## Review Focus

Uncovered failure modes most likely to bite a real visitor or the owner. Each has a test in the owning task (marked **RF1** to **RF5**).

1. **RF1** Visitor scrolls, uses keys or swipes before choosing on the gate, or JS fails. Expected: locked only when JS runs; unlocked without JS; no scroll chaining on iOS. (Task 4.2)
2. **RF2** Scroll outruns frame loading, or the connection drops mid-walk. Expected: nearest loaded frame is shown, never blank, never an error. (Task 4.1)
3. **RF3** Owner logs in just after midnight, from a device with the wrong clock, or an attacker keeps failing. Expected: prefix uses Bali time with 10 minutes of grace; exactly one alert on the 3rd failure; the owner can always recover with the reset secret. (Task 3.7)
4. **RF4** Chinese page has a missing translation or long strings. Expected: English story with an "English" tag; no overflow or clipped text at 360 px. (Tasks 3.2, 5.1)
5. **RF5** Owner dragged widgets on a phone, or a saved layout names a widget that was removed. Expected: page still scrolls normally by touch; unknown ids are dropped; Reset restores the default. (Task 3.9)

---

## File Structure

```
AGENTS.md  STATUS.md
docs/  DECISIONS.md  PHASE-PROMPTS.md  UNVERIFIED.md  china-test.md  DESIGN.md  koko-design.md
hero/  manifest.json  frames/desktop/  frames/phone/  still.webp
scripts/  hero-standin.mjs  hero-cut.mjs  check-docs.mjs  check-i18n.mjs  check-contrast.mjs
          check-no-placeholder.mjs  check-no-samples.mjs  integrity-manifest.mjs  check-music-licence.mjs
src/pages/en|zh/  index, stories, events, videos, contact, privacy, credits
src/components/   gate/ menu/ hero/ trail/ rider/ showcase/ calendar/ videos/ counters/ sponsor/ music/
src/lib/          i18n.ts  manifest.ts  frame-engine.ts  events.ts  videos.ts  login-prefix.ts  governor.ts
src/admin/        login/  layout/  widgets/  editors/
functions/api/    contact.ts  subscribe.ts  collect.ts  admin/{login,stats,layout,translate,publish}.ts
supabase/migrations/  *.sql    supabase/tests/  *.test.ts
.github/workflows/ ci.yml keepalive.yml backup.yml rebuild-daily.yml integrity-watch.yml site-watch.yml weekly-note.yml
workers/heartbeat/  wrangler.toml  src/index.ts   (Cloudflare Cron Trigger, second schedule for the same jobs)
tests/unit/  tests/e2e/  tests/fixtures/
public/  _headers  robots.txt  music/  licences/
```

---

## Phase 0: Spec (`phase/0-spec`)

**Goal:** One truth in the repo. No code.

### Task 0.1: Seed the repo documents

**Files:** Create `AGENTS.md`, `STATUS.md`, `docs/DECISIONS.md`, `docs/PHASE-PROMPTS.md`, `docs/UNVERIFIED.md`, `docs/china-test.md`, `docs/koko-design.md`; Test `scripts/check-docs.mjs`.

**Interfaces:** Produces `STATUS.md` with a first line `Phase: <n> <name> | Task: <id> | Branch: <name>` that every agent updates. Produces `scripts/check-docs.mjs` (exit 1 if any listed file is missing or `STATUS.md` has no phase line).

- [ ] **Step 1:** Write `scripts/check-docs.mjs`. Test: running it with `STATUS.md` removed exits 1 and names the missing file.
- [ ] **Step 2:** Copy the files delivered with this plan (`AGENTS.md`, `DECISIONS.md`, `STATUS.md`, `PHASE-PROMPTS.md`) and `koko-design.md`. Run `node scripts/check-docs.mjs`. Expected: exit 0.
- [ ] **Step 3:** Create `docs/china-test.md` with blank fields: `tester`, `domain_budget_per_year`, `pass_rule` (proposed: page opens in about 5 s on a mainland phone, unconfirmed), `result`. All blank is allowed in Phase 0.
- [ ] **Step 4:** Commit on `phase/0-spec`.

### Task 0.2: Re-check free-tier numbers

**Files:** Modify `docs/UNVERIFIED.md`.

- [ ] **Step 1:** For each of Supabase Free (DB size, storage, pause rule and restore window, backups), GitHub scheduled-workflow 60-day rule for private repos, Cloudflare Cron Triggers on Free, Cloudflare Pages (builds per month, files, file size), Pages Functions and Workers (daily requests, CPU time), Workers AI (daily Neurons, which models are free), GitHub Actions (minutes for private repos): open the official page, write the figure, the URL and today's date in a table. Anything not found stays marked `UNVERIFIED`.
- [ ] **Step 2:** Verification: `docs/UNVERIFIED.md` has no row without a date or a source URL.

### Task 0.3: Palette choice (owner)

- [ ] **Step 1:** Produce three palette options in `docs/DESIGN.md` (each: two-tone base plus one accent, with contrast ratios for body text, headings and accent on both backgrounds, at 5 points of the morning-to-dusk range). The owner picks one by editing `chosen:`.

**Phase 0 gate:** Owner approved `DECISIONS.md` and the palette. Owner confirms 2FA is on for GitHub, Cloudflare and Supabase (steps were sent in chat; the agent cannot do it). China test fields exist (blank allowed). Evidence: `check-docs.mjs` output and owner message.

---

## Phase 1: Scaffold (`phase/1-scaffold`)

**Goal:** Empty site builds, deploys, is safe and has the data layer. Includes the hero stand-in so later phases have a real image engine to test.

### Task 1.1: Repo, CI and hooks

**Files:** Create `.github/workflows/ci.yml`, `.husky/pre-commit` (or `lefthook.yml`), `biome.json`, `.gitleaks.toml`, `knip.json`.

- [ ] **Step 1:** Test: staging a file containing a fake key `sk_test_1234567890abcdefghijkl` is blocked by the pre-commit hook (gitleaks). Run `git commit`; expected: non-zero exit, secret named.
- [ ] **Step 2:** CI runs biome, knip, osv-scanner, gitleaks, `check-docs`, unit tests, build. Branch rule: no direct push to `main`.
- [ ] **Step 3:** Verification: push a branch; CI green; a deliberately failing lint breaks CI.

### Task 1.2: Astro app with two languages

**Files:** Create `astro.config.mjs`, `src/lib/i18n.ts`, `src/pages/en/index.astro`, `src/pages/zh/index.astro`, `scripts/check-i18n.mjs`; Test `tests/unit/i18n.test.ts`.

**Interfaces:** Produces `t(key: string, lang: 'en' | 'zh'): string`, `alternates(path: string): { lang: string; href: string }[]` (includes `x-default` to `/en/`).

- [ ] **Step 1:** Test: `t('menu.stories','zh')` returns a non-empty Chinese string; a key present in `en` but missing in `zh` makes `scripts/check-i18n.mjs` exit 1.
- [ ] **Step 2:** Test: `alternates('/stories')` returns `en`, `zh-Hans`, `x-default` entries.
- [ ] **Step 3:** Implement. Home redirects `/` to `/en/` with a plain link (no forced language switch).

### Task 1.3: Cloudflare Pages deploy, headers and the China test deploy

**Files:** Create `public/_headers`, `public/robots.txt`; Modify `docs/china-test.md`.

- [ ] **Step 1:** `_headers`: strict CSP with report endpoint `/api/csp-report`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. `/admin*` gets `X-Robots-Tag: noindex`. `robots.txt`: allow search and answer bots, disallow `/admin` and `/api`. AI training bots disallowed (Cloudflare Free plan also lets you set Search, Agent, Training per type: allow Search and Agent, block Training).
- [ ] **Step 2:** Deploy the empty site to `<project>.pages.dev`. Test: `curl -I` shows the CSP header; `/admin/` returns the noindex header.
- [ ] **Step 3:** Throwaway China test: owner sends the URL to a mainland tester or uses a free China speed-test site (names not verified). Record in `docs/china-test.md`. If the owner has not arranged it yet, mark `PENDING` with a date; the Phase 6 gate cannot pass while it is `PENDING`.

### Task 1.4: Database, row level security and tests

**Files:** Create `supabase/migrations/0001_core.sql`, `0002_rls.sql`; Test `supabase/tests/rls.test.ts`.

**Interfaces:** Tables (key columns): `stories(id, slug, status, title_en, body_md_en, title_zh, body_md_zh, zh_status, sample, published_at)`, `events(id, title_en, title_zh, starts_on date, ends_on date, area, category, source_url, sample)`, `videos(id, youtube_id, title_en, title_zh, pinned bool, published_at, sample)`, `messages`, `subscribers(email, consent_at)`, `settings(key, value)`, `audit_log(id, at, action, detail)`, `visits_daily(day, country, region, page, lang, device, referrer_host, n)`, `hash_manifests(build_id, at, files jsonb)`, `admin_layout(breakpoint, layout jsonb)`, `glossary(term_en, term_zh)`, `heartbeat(id int primary key, at timestamptz, source text)` (one row per source, updated in place). `zh_status` is one of `machine_draft`, `needs_review`, `approved`. No column anywhere stores an IP.

- [ ] **Step 1:** Tests: anon cannot read `stories` where `status <> 'published'`; anon cannot read `messages`, `subscribers`, `audit_log`; anon can insert into `subscribers` only through the function role; admin can do all.
- [ ] **Step 2:** Run tests; expected FAIL before the policies exist. Implement migrations and policies. Run again; PASS.
- [ ] **Step 3:** Test: a schema scan finds no column named like `ip`, `ip_address`, `remote_addr`.

### Task 1.5: Scheduled jobs

**Files:** Create `.github/workflows/keepalive.yml`, `backup.yml` (weekly dump to an encrypted artifact), `rebuild-daily.yml` (calls the Pages deploy hook; drops past events), `workers/heartbeat/wrangler.toml`, `workers/heartbeat/src/index.ts`, `supabase/migrations/0003_heartbeat.sql`; Test `tests/unit/heartbeat.test.ts`.

**Why:** Supabase Free pauses a project with low activity over 7 days (official docs, checked 18 Dec). GitHub turns off scheduled workflows after 60 days without a repo commit (documented for public repos; private repos UNVERIFIED, so assume it applies). A silent pause or a silent stop would also kill the integrity watcher. So there are two independent schedules and an alarm.

**Interfaces:** `runHeartbeat(db: DbClient, source: 'github' | 'cloudflare', now: Date): Promise<{ ok: boolean; wroteAt: string }>` in `workers/heartbeat/src/index.ts`. It upserts `heartbeat(id, at, source)` for its own source and reads it back; `ok` is true only when the value read equals the value written. `heartbeatAge(rows: {source: string; at: string}[], now: Date): { source: string; hours: number }[]` and `isStale(ages, limitHours = 48): boolean` in `src/lib/heartbeat.ts`.

- [ ] **Step 1:** Write failing tests. (a) `runHeartbeat` with a fake db returns `ok: true` and a new `wroteAt` on each call; a fake db that returns an old value gives `ok: false`. (b) `isStale` is false when either source is under 48 h old and true only when both are 48 h or older. (c) the workflow file `keepalive.yml` contains a `schedule` cron and a `workflow_dispatch`, and `wrangler.toml` contains a `triggers.crons` entry (a small test reads both files).
- [ ] **Step 2:** Run the tests; expected FAIL. Implement the migration, `runHeartbeat`, and `src/lib/heartbeat.ts`. Run again; PASS.
- [ ] **Step 3:** `keepalive.yml` runs daily and calls the same function through the Supabase REST API with the service key from GitHub secrets. The Cloudflare Worker `workers/heartbeat` runs daily on a Cron Trigger with the key from a Cloudflare secret. Both write a real row and read it back. Stagger them by 12 hours. Neither key ever appears in the repo or in chat.
- [ ] **Step 4:** Alarm: the daily job (either schedule) calls `isStale` on `heartbeat`; when true it sends one Telegram message to the private bot and writes an `audit_log` row. It sends at most one alarm per day.
- [ ] **Step 5:** Verification: run `keepalive.yml` with `workflow_dispatch` and trigger the Worker once (`wrangler dev --test-scheduled` or the dashboard Trigger button). Expected: both `heartbeat` rows show a new `at`. Then stop one schedule on purpose, confirm the other keeps `isStale` false, and confirm no alarm is sent.
- [ ] **Step 6:** Add to `docs/runbook.md`: "Email says the project will be paused" or "project is paused" → Supabase Dashboard → select the project → Resume project. Restore window: docs say up to 1 year in the text and 90 days in the heading; treat 90 days as the limit. "GitHub says a workflow was disabled" → Actions tab → the workflow → Enable workflow. Also add one line: make one real commit at least every 45 days (for example a content change) as a third safety net.
- [ ] **Step 7:** Add rows to `docs/UNVERIFIED.md` with today's date: 60-day workflow rule for private repos; Supabase restore window (1 year vs 90 days); Cloudflare Cron Trigger limits on the Free plan; Cloudflare Workers Free 100,000 requests per day (third-party source).

### Task 1.6: Hero manifest and stand-in generator

**Files:** Create `hero/manifest.json`, `scripts/hero-standin.mjs`, `scripts/check-no-placeholder.mjs`, `src/lib/manifest.ts`; Test `tests/unit/manifest.test.ts`.

**Interfaces:** Produces `HeroManifest { placeholder: boolean; source: { width: number; height: number }; desktop: { dir: string; count: number; width: number }; phone: { dir: string; count: number; width: number; focus_x: number }; lastFrameColor: string; still: string }` and `loadManifest(): HeroManifest`. Produces `scripts/check-no-placeholder.mjs` (exit 1 when `placeholder` is true and `NODE_ENV=production`).

- [ ] **Step 1:** Test: `loadManifest()` on the generated stand-in returns `placeholder: true`, `desktop.count = 24`, and every listed frame file exists.
- [ ] **Step 2:** Test: `check-no-placeholder.mjs` exits 1 in production mode and 0 in development.
- [ ] **Step 3:** Implement the generator: about 24 code-drawn frames (gradient sky, hills, "KK" mark, visible label "PLACEHOLDER"), desktop set and phone set, plus `still.webp`. Wire `check-no-placeholder` into the production build.

**Phase 1 gate:** Empty site live on the preview URL; CI green; RLS tests pass; secret hook blocks a fake key; keepalive ran once; production build fails while the stand-in exists (show the failing output). Evidence: screenshots of CI and the failing production build.

---

## Phase 2: Design system (`phase/2-design-system`)

**Goal:** The look is fixed before any page. Follow the owner's chosen palette and `mockups/` as direction, not as a final.

### Task 2.1: Tokens and rules

**Files:** Modify `docs/DESIGN.md`; Create `src/styles/tokens.css`, `scripts/check-contrast.mjs`; Test `tests/unit/contrast.test.ts`.

**Interfaces:** Produces CSS variables `--bg`, `--ink`, `--accent`, `--sand`, `--card`, `--dusk-0` to `--dusk-4`. Produces `contrastRatio(fg: string, bg: string): number`.

- [ ] **Step 1:** Test: `contrastRatio('#000000','#ffffff')` equals 21 (rounded); ink on every `--dusk-*` background is at least 4.5; accent on its background is at least 3 for large text.
- [ ] **Step 2:** Implement. Self-hosted fonts (serif display, clean sans). Chinese uses system fonts (PingFang SC, Microsoft YaHei, Noto Sans CJK SC) with a larger body size, taller line spacing, no italics, no letter-spacing.
- [ ] **Step 3:** Test: a scan of `src` finds no hard-coded colour outside `tokens.css`.

### Task 2.2: Components and `/styleguide`

**Files:** Create `src/components/{ui,card,button,field,chip}/*`, `src/pages/styleguide.astro`; Test `tests/e2e/styleguide.spec.ts`.

- [ ] **Step 1:** Test (Playwright, each width in Global Constraints, both languages): `document.documentElement.scrollWidth <= window.innerWidth`; every button and link has a hit area of at least 44 x 44 px; screenshots saved to `tests/e2e/__shots__`.
- [ ] **Step 2:** Implement components with all states (default, hover, focus-visible, active, disabled, error). Story card, event card, video card, floating-menu button, form fields.
- [ ] **Step 3:** Run; PASS; attach the screenshot set.

### Task 2.3: Admin theme and sponsor slot

**Files:** Create `src/styles/admin.css`, `src/components/sponsor/SponsorSlot.astro`; Test `tests/unit/sponsor.test.ts`.

**Interfaces:** `SponsorSlot` props `{ slot: 'between' | 'footer'; item?: { image: string; href: string; alt: string; w: number; h: number } }`. With no `item` it renders nothing and takes zero height.

- [ ] **Step 1:** Test: with no item, rendered HTML is empty; with an item it has `rel="sponsored noopener"`, a "Sponsored" label, explicit `width` and `height` attributes.
- [ ] **Step 2:** Admin glass rule: `@supports not (backdrop-filter: blur(1px))` and `@media (max-width: 820px)` use solid backgrounds. Test: computed `backdrop-filter` on `.w` at 390 px is `none`.

**Phase 2 gate:** `/styleguide` screenshots at all widths and both languages; contrast test green; no hard-coded colours; zero public use of `backdrop-filter`.

---

## Phase 3: Build (`phase/3-build`)

**Goal:** Everything works except the hero engine polish, the extra motion and AI discovery. Home is functional with the still hero.

### Task 3.1: Content model and sample seed

**Files:** Create `seed/sample-content.json`, `scripts/seed.mjs`, `scripts/check-no-samples.mjs`; Test `tests/unit/samples.test.ts`.

- [ ] **Step 1:** Test: `check-no-samples.mjs` exits 1 in production mode when any row has `sample: true`, and prints how many.
- [ ] **Step 2:** Build the seed: real upcoming Bali events (name, dates, place, `source_url`) taken from public sources and checked, never invented; short neutral-voice sample stories written fresh from public facts (no first-person claims); public YouTube links credited to their channel; no downloaded images, use code-drawn scenes. Every item `sample: true`. Admin and preview show a "Sample" badge.
- [ ] **Step 3:** Verification: seed into a dev database; the production build refuses to run.

### Task 3.2: Public pages and SEO

**Files:** Create pages under `src/pages/{en,zh}/`, `src/components/seo/Head.astro`, `src/lib/schema.ts`, `scripts/check-seo.mjs`; Test `tests/unit/schema.test.ts`.

**Interfaces:** Produces `articleJsonLd(story): object`, `eventJsonLd(event): object`, `videoJsonLd(video): object`, `siteJsonLd(): object` (includes `alternateName: "Koko Travelling"`).

- [ ] **Step 1:** Test: every built page has exactly one `<h1>`, a unique title, a canonical link and `hreflang` pairs; JSON-LD for the three types has the required properties.
- [ ] **Step 2:** **RF4** Test: a story with no approved Chinese text, requested at `/zh/stories/<slug>`, renders the English body with an "English" tag; a 120-character Chinese title does not overflow its card at 360 px.
- [ ] **Step 3:** Implement pages: Home (still hero for now), Stories (list, detail), Events, Videos (click-to-load `youtube-nocookie.com` facade plus "Watch on YouTube" link), Contact, Privacy (states the exact analytics claim and the "no tracking cookies" notice), Credits, About (name of the owner, what the site is). Footer link list on every page. Sitemap with hreflang, IndexNow ping on publish, `llms.txt` as a tiny optional file.

### Task 3.3: Floating menu with contacts

**Files:** Create `src/components/menu/{FloatingMenu.tsx,menu-state.ts}`, `src/components/menu/contacts.ts`; Test `tests/unit/menu.test.ts`, `tests/e2e/menu.spec.ts`.

**Interfaces:** `contactLinks(lang): { id: 'whatsapp'|'telegram'|'line'|'wechat'; href?: string; popup?: { id: string; qr: string } }[]` (order: whatsapp, telegram, line, wechat for `en`; wechat first for `zh`). Reads IDs from `src/config/site.ts`, never from code. `snapEdge(x: number, y: number, vw: number, vh: number): { x: number; y: number }`.

- [ ] **Step 1:** Tests: link formats `https://wa.me/<number>`, `https://line.me/R/ti/p/%40<id>`, `https://t.me/<username>`; WeChat has a popup and no `href`; `zh` order starts with wechat.
- [ ] **Step 2:** Tests: `snapEdge` keeps the icon inside the viewport and away from the 24 px back-swipe edge; a drag longer than 6 px does not open the menu; Tab and Enter open it for keyboard users.
- [ ] **Step 3:** Tests (e2e): on a non-Home page the icon is visible and clickable at first paint; on Home it is not rendered until a choice exists; with JS disabled the footer link list is visible.
- [ ] **Step 4:** Implement. Phone: full-screen sheet; tablet and desktop: panel beside the icon. Contact IDs from `src/config/site.ts` with the real IDs filled by the owner before Phase 6.

### Task 3.4: Events calendar

**Files:** Create `src/lib/events.ts`, `src/components/calendar/{Calendar.tsx,DayPanel.tsx}`; Test `tests/unit/events.test.ts`, `tests/e2e/calendar.spec.ts`.

**Interfaces:** `eventsByDay(events: EventItem[], month: string, filter: EventFilter, today: string): Map<string, EventItem[]>` where `EventFilter = { weekend?: boolean; weekdays?: boolean; area?: string; category?: string }`, months as `YYYY-MM`, days as `YYYY-MM-DD`, Bali time (UTC+8), Monday first. Past days return no events.

- [ ] **Step 1:** Tests with Dec 2026 and `today = '2026-12-16'`: events on the 19th (1), 20th (2), 24th (1), 26th (2), 27th (3), 31st (3) give those counts; day 27 is a Sunday; a day with zero events has no map entry (so no badge); a multi-day event from the 24th to the 26th appears on all three days; the weekend filter keeps only 19, 20, 26, 27.
- [ ] **Step 2:** Tests (e2e): clicking a day with events opens the panel with at most 3 cards and "+N more" linking to `/events` filtered to that day; clicking the same day, pressing Escape, or clicking outside hides it; a day without events is not focusable. Phone width shows a bottom sheet.
- [ ] **Step 3:** Implement. Chips: This weekend, Weekdays, This month, Next month, area, category (only when data has them). Chips change the badges. Panel sort: soonest.

### Task 3.5: Stories showcase, videos row, counters

**Files:** Create `src/lib/videos.ts`, `src/components/showcase/{Showcase.tsx,showcase-controller.ts}`, `src/components/videos/Videos.tsx`, `src/components/counters/Counter.tsx`; Test `tests/unit/showcase.test.ts`, `tests/unit/videos.test.ts`.

**Interfaces:** `createShowcase(opts: { count: number; intervalMs: number }): { index: number; paused: boolean; next(): void; goto(i: number): void; pause(reason: 'touch'|'hover'|'focus'|'button'|'reduced-motion'): void; resume(): void; tick(dtMs: number): void }`. `pickVideos(videos: Video[], n = 4): Video[]` (pinned first, then newest, no sorting controls).

- [ ] **Step 1:** Tests: with `intervalMs: 6000`, six `tick(1000)` calls advance `index` by 1 and wrap after `count`; `pause('touch')` stops advancing until `resume()`; with reduced motion it never advances on its own.
- [ ] **Step 2:** Tests: `pickVideos` returns pinned videos first then newest, length at most `n`, no duplicates.
- [ ] **Step 3:** Counters show real database numbers once on scroll into view and show the final number immediately under reduced motion. Videos show a featured card with an ambient loop (see 4.5) and a row of thumbnails that drift on desktop and swipe on phones. Thumbnails only; YouTube loads after a tap.

### Task 3.6: Contact and newsletter

**Files:** Create `functions/api/contact.ts`, `functions/api/subscribe.ts`, `src/lib/antispam.ts`; Test `tests/unit/antispam.test.ts`.

**Interfaces:** `verifySubmission(input: { honeypot: string; pow?: string; turnstileToken?: string }, ctx: { country: string }): Promise<{ ok: boolean; reason?: string }>`. Turnstile is checked when a token is present. For visitors where Turnstile cannot load (mainland China), a proof-of-work value plus the honeypot plus a rate limit is required instead.

- [ ] **Step 1:** Tests: a filled honeypot is rejected; a missing token with no proof-of-work is rejected; a valid proof-of-work with no token is accepted for `country: 'CN'`; the Telegram alert text contains no email or phone number from the form.
- [ ] **Step 2:** Test: the built client bundle contains neither the Telegram bot token nor the Supabase service key (grep of `dist/`).
- [ ] **Step 3:** Implement. Newsletter is collect only, with consent time stored. Store messages with the language, never the IP.

### Task 3.7: Admin login

**Files:** Create `src/lib/login-prefix.ts`, `functions/api/admin/login.ts`, `src/admin/login/Login.tsx`; Test `tests/unit/login-prefix.test.ts`, `tests/unit/lockout.test.ts`.

**Interfaces:** `splitDayPrefix(input: string, now: Date): { ok: boolean; rest: string }` (prefix is `MON|TUE|WED|THU|FRI|SAT|SUN` + `_`, Bali time UTC+8, yesterday's prefix accepted until 10 minutes after midnight). `nextDelayMinutes(failures: number): number` (0 up to 4, then 1, 5, 15, 60 and stays 60). `isStrongPassphrase(p: string): boolean` (at least 16 characters, rejects `abc123`-style and common lists).

- [ ] **Step 1:** **RF3** Tests: at `2026-12-17T16:05:00Z` (Fri 00:05 Bali) `THU_x` is accepted and `FRI_x` is accepted; at `00:11` Bali only `FRI_x`; a wrong prefix and a wrong password return the same message and status; the 3rd consecutive failure triggers exactly one Telegram alert and the 4th does not send another; a successful login always sends a Telegram alert; `nextDelayMinutes(5)` is 1 and `nextDelayMinutes(8)` is 60.
- [ ] **Step 2:** Test: `isStrongPassphrase('abc123')` is false and a 20-character random string is true; setup refuses a weak passphrase.
- [ ] **Step 3:** Implement. The function checks the prefix, then forwards `rest` to Supabase Auth for a hidden fixed account (hashing happens in Supabase). Then asks for a TOTP code. Cookie flags `HttpOnly`, `Secure`, `SameSite=Strict`; 30 minutes idle sign-out; Turnstile on the form. Failure count is global (no IP). Recovery: a reset secret in Cloudflare, steps in `docs/runbook.md`.

### Task 3.8: Admin editing and the AI helper

**Files:** Create `src/admin/editors/*`, `functions/api/admin/translate.ts`, `functions/api/admin/publish.ts`, `src/lib/rebuild.ts`; Test `tests/unit/translate.test.ts`, `tests/unit/rebuild.test.ts`.

**Interfaces:** `draftChinese(input: { title: string; body_md: string }, glossary: Glossary): Promise<{ title_zh: string; body_md_zh: string }>` (public fields only, glossary terms forced). `scheduleRebuild(now: number, last: number, debounceMs = 300000): 'now' | 'wait'`.

- [ ] **Step 1:** Tests: `draftChinese` is called with only title and body (a spy shows no email, no messages); the result is saved as `zh_status = 'machine_draft'`; editing the English of an `approved` story sets `zh_status = 'needs_review'`; Ubud becomes 乌布 from the glossary.
- [ ] **Step 2:** Tests: three publishes within 5 minutes cause one rebuild; image upload without alt text is rejected.
- [ ] **Step 3:** Implement with Cloudflare Workers AI free models first (Gemini only as a backup for already published text). Markdown editor, images to Supabase Storage, language tabs, preview. Every admin action writes `audit_log`.

### Task 3.9: Console grid and widgets

**Files:** Create `src/admin/layout/Grid.tsx`, `src/admin/widgets/registry.ts`, `src/admin/widgets/*.tsx`, `functions/api/admin/{stats,layout}.ts`; Test `tests/unit/layout.test.ts`, `tests/e2e/console.spec.ts`.

**Interfaces:** `WidgetDef { id: string; title: string; size: 'S' | 'M'; Component: React.FC<{ range: '1d'|'7d'|'30d' }> }`. `normalizeLayout(saved: Layout, registry: WidgetDef[]): Layout` (drops unknown ids, appends missing widgets at the end). Widgets in v1: Views, Top content, Visitors (globe), Walk-or-skip funnel, Language ring, Device ring, Referrers, Control and logs, Messages, Coming up. Data polled every 30 to 60 s.

- [ ] **Step 1:** **RF5** Tests: `normalizeLayout` drops an id that is not in the registry and adds a new widget; Reset returns the default layout; layouts are stored per breakpoint (`sm`, `md`, `lg`).
- [ ] **Step 2:** **RF5** Test (e2e, touch emulation at 390 px): a swipe on a card body scrolls the page; dragging only starts from the grip handle or after a long press; no horizontal scroll.
- [ ] **Step 3:** Implement with react-grid-layout (vertical compaction gives the auto-tidy). In this phase widgets use the 2D-with-3D-look SVG versions. Control and logs shows the log feed, severity counts, quick-create buttons and a "Change request" button that only creates a note for now (the real flow is Phase 9).

### Task 3.10: First-party counters

**Files:** Create `functions/api/collect.ts`, `.github/workflows/rollup.yml`; Test `tests/unit/collect.test.ts`.

**Interfaces:** `POST /api/collect` body `{ events: { type: 'view'|'walk_start'|'walk_skip'|'walk_finish'|'reach_stories'|'lang'; page: string; lang: 'en'|'zh'; device: 'phone'|'tablet'|'desktop'; ref?: string }[] }`. Country and region come only from `request.cf`.

- [ ] **Step 1:** Tests: the handler never reads `cf-connecting-ip` or `x-forwarded-for` (search the source); a batch of 20 events becomes upserts into `visits_daily`; unknown event types are dropped; the rollup deletes raw rows older than 90 days.
- [ ] **Step 2:** The browser sends one batched beacon when the page becomes hidden. Privacy text matches this exactly.

### Task 3.11: Music

**Files:** Create `src/components/music/Player.tsx`, `scripts/check-music-licence.mjs`, `public/licences/`; Test `tests/unit/music.test.ts`.

**Interfaces:** `shouldLoadMusic(env: { saveData: boolean; hasTrack: boolean; hasUserGesture: boolean; hidden: boolean }): boolean`.

- [ ] **Step 1:** Tests: false when `saveData` is true, when there is no track, before any user gesture, or when the tab is hidden; true otherwise. `check-music-licence.mjs` fails if a track has no licence file next to it.
- [ ] **Step 2:** Implement: loop of 250 to 500 KB (measure, drop the feature if heavier), `preload="none"`, starts after the first click on the gate (Start or Skip), default volume 0.3, slider and mute inside the menu plus a small speaker icon by the menu icon, persisted across pages with Astro view transitions (fallback: resume from the saved position). If there is no track the control is hidden.

### Task 3.12: File-change monitor, site watcher, weekly note

**Files:** Create `scripts/integrity-manifest.mjs`, `.github/workflows/integrity-watch.yml`, `site-watch.yml`, `weekly-note.yml`, `functions/api/admin/log.ts`; Test `tests/unit/integrity.test.ts`.

**Interfaces:** `buildManifest(distDir: string): Record<string, string>` (path to SHA-256). `diffManifest(expected: Record<string,string>, live: Record<string,string>): { added: string[]; changed: string[]; removed: string[] }`. `unknownScripts(html: string, allowed: string[]): string[]`.

- [ ] **Step 1:** Tests: a changed file shows in `changed`; a new `.js` shows in `added`; `unknownScripts('<script src="//evil.example/x.js"></script>', [])` returns that URL; a normal rebuild (new manifest written by CI first) produces an empty diff.
- [ ] **Step 2:** CI writes the manifest to `hash_manifests` on every build and publishes `/_integrity/files.json`. The watcher runs about 4 times a day, fetches each live file, compares to the latest CI manifest, scans HTML for unknown scripts, and sends mismatches to the console log and the private Telegram bot. CSP violation reports go to the same log. The site watcher checks uptime, broken links and speed. The weekly note feeds only aggregated console numbers to the AI and saves a `pending` note.
- [ ] **Step 3:** Document in `docs/runbook.md`: this detects tampering, it does not prevent it; the manifest is stored apart from the repo and both accounts need 2FA.
- [ ] **Step 4:** Silence is an alarm too. The watcher also runs from the Cloudflare heartbeat Worker (Task 1.5) so it is not tied to one GitHub schedule. Test: `isStale` on a `heartbeat` list where the watcher's last run is older than 48 h returns true and produces one Telegram message.

**Phase 3 gate:** Lighthouse mobile at least 90 performance and 100 SEO and accessibility on Stories, Events, Videos; schema validates; both languages crawlable; admin tested by keyboard and at 390 px; all unit tests green; the production build still refuses samples and the stand-in.

---

## Phase 4: Motion (`phase/4-motion`)

**Goal:** The film hero, the gate, the trail, the rider and the animated console, still light.

### Task 4.1: Frame engine

**Files:** Create `src/lib/frame-engine.ts`, `src/components/hero/Hero.tsx`; Test `tests/unit/frame-engine.test.ts`.

**Interfaces:** `createFrameEngine(canvas: HTMLCanvasElement, m: HeroManifest, opts: { set: 'desktop'|'phone'; load: (i: number) => Promise<ImageBitmap> }): { setProgress(p: number): void; preloadStart(fraction: number): Promise<void>; nearestLoaded(i: number): number | null; dispose(): void }`. Frames are never scaled up in the browser.

- [ ] **Step 1:** **RF2** Tests with a fake loader: with only frames 0 to 3 loaded, `setProgress(0.9)` draws frame 3 and never an empty canvas; `nearestLoaded(10)` returns 3; when `load` rejects for a frame the engine keeps the previous frame and retries later.
- [ ] **Step 2:** Test: `preloadStart(0.12)` loads about 12% of the frames, in order, and only when the connection is good and Save-Data is off (inject the environment); remaining frames load ahead of the scroll position, nearest first.
- [ ] **Step 3:** Implement with `requestAnimationFrame`, one shared loop (`src/lib/governor.ts`) that pauses off-screen and on a hidden tab and drops quality when the frame time is slow.

### Task 4.2: Choice gate and scroll lock

**Files:** Create `src/components/gate/Gate.tsx`, `src/components/gate/gate-state.ts`; Test `tests/unit/gate.test.ts`, `tests/e2e/gate.spec.ts`.

**Interfaces:** `getChoice(): 'walk' | 'skip' | null`, `setChoice(c: 'walk' | 'skip'): void` (this visit only), `gateAvailable(env: { saveData: boolean; reducedMotion: boolean }): { start: boolean; skip: boolean }`.

- [ ] **Step 1:** **RF1** Tests (e2e): with JS enabled, before a choice, `wheel`, `ArrowDown`, `Space`, `PageDown` and a touch swipe leave `scrollY` at 0; with JS disabled the page scrolls and the content is readable; after a choice the lock is gone; the floating menu icon is absent from the DOM before a choice.
- [ ] **Step 2:** Tests: `gateAvailable({saveData:true, reducedMotion:false})` gives `{ start: false, skip: true }`; the same for reduced motion.
- [ ] **Step 3:** Implement. First stills and signposts are HTML over the still image (bilingual). EN | 中文 visible on the gate. Focus starts on the two buttons. A "Take the walk" link in the menu replays. A small "Skip to stories" pill stays during the walk. Choice counts go to `collect`.

### Task 4.3: Transition, trail, dusk colour

**Files:** Create `src/components/trail/Trail.tsx`; Test `tests/e2e/trail.spec.ts`.

- [ ] **Step 1:** Test: at 5 scroll positions along the page, ink on the page background has contrast of at least 4.5 (sample the computed colours).
- [ ] **Step 2:** Implement: last frame slides up and fades (movement and opacity only, no blur); the dotted SVG trail starts where the film ended; page colour moves through `--dusk-0` to `--dusk-4`. Phones: simple line draw. Reduced motion: still page with the line drawn.

### Task 4.4: Rider on the scooter

**Files:** Create `src/components/rider/Rider.tsx`, `public/rider.svg`; Test `tests/e2e/rider.spec.ts`.

- [ ] **Step 1:** Tests: the SVG is 15 KB or smaller; when scrolling is idle for 2 s the rider still animates (the idle timeline reports progress); it uses only `transform` and `opacity`; it pauses when off-screen and on a hidden tab; under reduced motion it holds one still pose.
- [ ] **Step 2:** Implement an original character: idle loop (breathing, head turn, bob, wheels ticking, scarf, small engine puff), plus riding along the trail and leaning with its slope; stops at Stories, Events, Videos. Exempt from the "one large moving block" rule.

### Task 4.5: Section motion

**Files:** Modify showcase, calendar, videos, counters components.

- [ ] **Step 1:** Tests (e2e): only one of showcase autoplay, marquee drift and loop video is moving at the same time on desktop; on a phone the marquee does not drift; under reduced motion nothing autoplays and counters show final numbers; the ambient loop does not start when `saveData` is true and does start when the card enters the viewport on a good connection.
- [ ] **Step 2:** Implement the motion described in design 4.7: badge pop with stagger, panel slide, showcase crossfade and slow zoom, counters count-up once.

### Task 4.6: Console 3D widgets

**Files:** Create `src/admin/widgets/three/{Globe.tsx,Bars3D.tsx,Donut3D.tsx}`, `src/admin/widgets/Pie3DLook.tsx`, `src/admin/gl-budget.ts`; Test `tests/unit/gl-budget.test.ts`.

**Interfaces:** `claimGl(id: string, max: number): boolean`, `releaseGl(id: string): void`. `max` is 2 on phones, 4 elsewhere.

- [ ] **Step 1:** Tests: a third `claimGl` on a phone returns false and that widget shows its 3D-look SVG version; widgets off-screen release their claim.
- [ ] **Step 2:** Implement: real WebGL for the globe (`cobe`, arcs from Bali to the top countries of the last 7 days, same card size as the others) and 2 or 3 showcase widgets; every other widget uses the SVG 3D look (extruded pie, tilted bars, depth shadow, hover tilt). Lazy-loaded, paused off-screen, still under reduced motion. Dragged card lifts with a shadow and the target slot shows a dashed outline.

### Task 4.7: Film cut script

**Files:** Create `scripts/hero-cut.mjs`; Test `tests/unit/hero-cut.test.ts` with a generated 3-second test clip in `tests/fixtures/`.

**Interfaces:** `node scripts/hero-cut.mjs <video> --fps 12 --focus-x 0.5` writes the desktop set at the source width (never upscaled), the phone portrait set (target 720 x 1280 when the source allows), `still.webp`, and updates `hero/manifest.json` with `placeholder: false`, `source`, counts and `lastFrameColor`. Warns when the source is under 1920 x 1080. Fails when the desktop set is over 4 MB or the phone set is over 1.5 MB.

- [ ] **Step 1:** Tests: a 1280 x 720 clip yields a desktop set 1280 px wide and a warning; the manifest records `source: { width: 1280, height: 720 }`; an oversized set exits 1 and prints the per-frame size and the number to lower.
- [ ] **Step 2:** Implement with ffmpeg and a WebP converter. The owner's final film should be at least 1920 x 1080 (4K is better), 24 or 30 fps, with the subject inside the centre 40% of the width so the phone crop never cuts it.

**Phase 4 gate:** Numbers on a throttled CPU run: steady 30 fps on a mid-range phone and 60 fps on desktop; hero JavaScript under 60 KB gzipped; LCP under 2.5 s; screenshots at the Global Constraints widths and a phone-size screen video of the walk, skip, menu and calendar; reduced-motion check; audio loop size measured.

---

## Phase 5: Test and harden (`phase/5-test`)

### Task 5.1: Responsive and language matrix

**Files:** Create `tests/e2e/matrix.spec.ts`.

- [ ] **Step 1:** **RF4** For every public page and key state (gate, menu open, calendar with a day open, console in drag mode), at each width and in both languages: no horizontal scroll, hit areas at least 44 px, no text clipped (compare `scrollWidth` and `clientWidth` of text containers), screenshots saved. Run on throttled 4G for the gate and walk.
- [ ] **Step 2:** The owner checks one real phone and one real tablet. Screenshots are not a substitute.

### Task 5.2: Audit and cleanup

- [ ] **Step 1:** On a new branch run `cleanup-audit-prompt V2.md`: dependency health, security audit, connection stability, abuse limits. Run gitleaks, semgrep, osv-scanner. Test RLS as anonymous, as non-admin and as admin. Confirm only the publishable key reaches the browser.
- [ ] **Step 2:** Simplify without changing behaviour (knip, jscpd, ast-grep); all existing tests must stay green.
- [ ] **Step 3:** Accessibility pass (keyboard only, screen reader labels on icon-only contacts, focus order on the gate and menu, reduced motion). Lighthouse again.

**Phase 5 gate:** Audit report with no open high item; all tests green; Lighthouse numbers recorded; owner real-device check done.

---

## Phase 6: Deploy (`phase/6-deploy`)

### Task 6.1: China test and domain

- [ ] **Step 1:** `docs/china-test.md` must have a result. If `pages.dev` fails and the owner approves a domain within their budget, buy it, put DNS on Cloudflare, switch `src/config/site.ts` base URL, and run the test again. If the owner decides to launch without China support, record that in `DECISIONS.md`.
- [ ] **Step 2:** Mainland fallback checks: no Google Fonts, Bilibili link beside YouTube, Baidu Webmaster registered, forms work through the proof-of-work path.

### Task 6.2: Production

- [ ] **Step 1:** Production secrets only in the host secret stores; Turnstile production keys; real contact IDs in `src/config/site.ts`.
- [ ] **Step 2:** Staging first. Production build must pass `check-no-placeholder` and `check-no-samples`. The only exception is the owner's deliberate soft launch with `HERO_MODE=nowalk` (still hero, straight to content); it never turns on by accident.
- [ ] **Step 3:** Rollback note in `docs/runbook.md`. Owner guide (plain words with screenshots): post, approve Chinese, back up, read the console, what the alerts mean, how to reset the admin.

**Phase 6 gate:** Live site passes the Phase 5 checks; the owner publishes one real story alone; first backup restored once on a scratch database.

---

## After launch (each its own branch)

- **Phase 7 `phase/7-zh-tw`:** `/zh-tw/` Traditional Chinese for Taiwan. Convert with OpenCC (10,162 stars, Apache-2.0, checked 17 Dec), AI draft plus owner review, Taiwan wording glossary, `hreflang` `zh-Hant`.
- **Phase 8 `phase/8-ai-discovery`:** event finder. At most 15 sources, terms and robots checked, daily job, AI sees public text marked untrusted, no tools, no secrets, writes `pending` drafts only. Research first.
- **Phase 9 `phase/9-change-request`:** "Change request" button creates a branch and a Cloudflare preview through a fine-grained token (one repo, no merge right). The owner reviews and merges in GitHub. No live code editor.
- **Banners:** switch on the sponsor slots when the owner has an advertiser; own images and links only; re-check cookie and CSP rules if any ad network is ever added.

---

## Self-review

- **Spec coverage:** gate and lock (4.2), menu and contacts (3.3), hero engine and stand-in (1.6, 4.1, 4.7), trail, dusk and rider (4.3, 4.4), calendar (3.4), showcase, videos, counters, loop (3.5, 4.5), banners (2.3), music (3.11), login (3.7), console, drag grid, 3D, logs widget (3.9, 4.6), AI helper and Chinese workflow (3.8), watcher, weekly note and file monitor (3.12), analytics counters and privacy (3.10), SEO and GEO (3.2), China and domain (1.3, 6.1), samples (3.1), branches per phase (Global Constraints), responsive checks (2.2, 5.1). Phase 8 and 9 are listed but not detailed because the spec defers them.
- **Open items carried in the repo:** China test fields, real contact IDs, final film date and format, trusted event sources, exact free-tier numbers (all in `UNVERIFIED.md` and `china-test.md`).
