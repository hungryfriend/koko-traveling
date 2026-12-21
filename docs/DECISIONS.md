# Owner decisions — V2

**Confirmed:** 21 December 2026.  
Owner-approved decisions are fixed unless the owner explicitly changes them. An implementation detail may be adjusted if the change is documented and does not change the product promise or spend money.

| # | Decision | Consequence |
|---|---|---|
| 1 | Koko Traveling is an event-discovery/editorial travel website, Bali first and Indonesia-wide second. | Events, calendar, agenda and event detail pages are the primary product. |
| 2 | Website can later list the owner's travel services/products and prices. | Reserve a services catalogue and content model; keep the public section disabled until owner content is ready. |
| 3 | No website booking, online payment, checkout, deposit, visitor account or public comments. | All enquiries and arrangements happen manually outside the site through owner-approved contact channels. |
| 4 | Stories and videos support the events product. | Homepage priority: event spotlight and next events, calendar/agenda preview, then stories and videos. |
| 5 | One owner/editor account. | No roles or multi-author workflow in V1; owner identity is allowlisted in the database. |
| 6 | Absolute budget is US$0. | No paid domain, paid plan, paid API, paid add-on, trial or card-on-file. If a free limit blocks a feature, simplify it. |
| 7 | English is primary at `/en/`; Simplified Chinese launches at `/zh/` (`zh-Hans`). | Every public UI string and published content field has an explicit language fallback. |
| 8 | Traditional Chinese is planned after launch at `/zh-tw/` (`zh-Hant`). | Keep data and routing ready; no need to delay launch for Traditional Chinese. |
| 9 | Use Astro for static-first pages, TypeScript, and small React islands where interaction warrants them. | Do not turn the whole site into a client-rendered SPA. |
| 10 | Target Cloudflare Workers with Static Assets and a small Worker API/Cron handler. | Do not start a new Pages deployment by default. Inspect the existing Worker first; do not overwrite it blindly. |
| 11 | Supabase Free is the database, authentication and media metadata/storage provider, subject to rechecking free limits. | Use Postgres, Auth, Storage and RLS. Keep public content readable without a user account. |
| 12 | GitHub repository is private. | Check actual GitHub Actions allowance and schedule behavior during Phase 0; do not assume undocumented quotas. |
| 13 | Existing URL is `https://koko.yoursmileistheremedy.workers.dev/`. | Treat as a current deployment endpoint, not proof of a working app. It returned `Hello World!` during the 21 Dec 2026 review. Verify account and Worker configuration before deployment. |
| 14 | Main theme is **Island Field Journal — Dark Edition**. | Dark cinematic editorial design: dark neo-skeuomorphism, premium travel photography, cartographic details, analog instrument cues and kinetic typography. See `docs/DESIGN.md`. |
| 15 | Public visual palette is dark-first: near-black, night jungle, deep green, ivory, muted gold/brass and restrained copper. | No large cream/parchment canvas. Small parchment/ticket details are optional accents only. Exact tokens are in `docs/DESIGN.md`. |
| 16 | The first screen must immediately expose event discovery. | Remove the old mandatory full-screen choice gate and scroll lock. No forced intro. |
| 17 | A cinematic intro remains an optional experience. | The visitor can start it or skip it; event content is still immediately accessible, including with JS disabled or reduced motion. |
| 18 | Hero content should feel fresh without random chaos. | Use a scheduled/editor-selected spotlight, today/this-weekend logic and a daily visual variant. Never randomly change event facts on refresh. |
| 19 | Calendar is a core feature, not a decorative widget. | Calendar, Agenda and optional Map views; mobile defaults to Agenda. Month grid has clear event counts and accessible day selection. |
| 20 | Event data must be verifiable. | Require status, start/end, venue/place, timezone, source and last verification. No unsourced sample event in production. |
| 21 | Bali events use `Asia/Makassar` by default; Indonesian events use the venue's IANA timezone. | Store absolute instants and timezone separately; display in venue-local time. |
| 22 | Admin authentication uses strong password + mandatory TOTP MFA. | Use Supabase Auth MFA and enforce `aal2` for admin writes. No weekday prefix. |
| 23 | Use server-side authorization and RLS. | UI hiding is not authorization. Test SQL grants and RLS for anon, non-owner and owner. |
| 24 | No `service_role` key in the browser. | Prefer owner-scoped sessions and RLS; never expose privileged credentials. |
| 25 | No IP address in the app's analytics database. | Use aggregated counts by day, page, language, device class and broad country where available. Do not claim hosting providers never process connection metadata. |
| 26 | No newsletter collection at launch. | No email list, newsletter table or mailing automation until the owner requests it and has a lawful, useful sending plan. |
| 27 | Contact form may send a private owner notification. | Store only necessary contact details; no contact/message data goes to AI. Retention/deletion rules must be implemented. |
| 28 | Backups must include both PostgreSQL data and Supabase Storage objects. | Supabase Free does not provide automatic backups; test restores. GitHub artifacts are temporary, not permanent archive storage. |
| 29 | Do not build artificial heartbeat writes solely to defeat Supabase inactivity pausing. | Monitor status, keep tested backups and document resume/recovery. Do not rely on keepalive as a guarantee. |
| 30 | Mainland China accessibility must be tested, not assumed. | Best-effort under $0. No paid domain/China Network. If inaccessible, document the limitation; do not spend. |
| 31 | Avoid China-sensitive hard dependencies. | Self-host fonts/assets; don't require Google Fonts, Google Maps, Google Analytics or external scripts. |
| 32 | No AI feature is required for launch. | AI event discovery/drafting is optional after launch, only with a verified free tier and strict human approval. |
| 33 | 3D/WebGL is not required for core pages or admin. | Use CSS/SVG depth effects; no Three.js dashboard dependency. |
| 34 | One branch and pull request per phase; owner merges. | Phase state and evidence live in repository, not chat memory. |
| 35 | Homepage visual style and content composition come from two different approved references. | Use `02-dark-visual-theme-reference.png` for styling only and `01-content-layout-reference.png` for content/layout only. Preserve the first reference's headline-left, featured-event panel, date rail, category strip and Up Next cards, but restyle them in the dark theme. |

## Superseded V1 decisions

The following V1 decisions are explicitly cancelled: Pages as the default new deployment target; mandatory scroll-locked start/skip gate; day-of-week password prefix; old homepage order Stories → Events → Videos; requirement for 3D admin widgets; AI helper and AI watcher at launch; paid-domain exception for failed China testing; and a dual keepalive system intended to prevent free-tier pausing.

## Still open (does not block V2 spec)

- Cloudflare account/Worker inspection and whether the existing endpoint can safely be reused.
- Actual free-tier usage and quota status in the owner's Cloudflare, Supabase and GitHub accounts.
- Which event organizers, venues and official event calendars should be treated as trusted sources.
- Owner's final public contact IDs/QR images (entered directly into deployment settings/admin, never sent in chat).
- The hero film/photos and music licence. A film is optional and not a launch blocker.
- Mainland China tester and exact device/network test windows. No paid domain budget exists.
