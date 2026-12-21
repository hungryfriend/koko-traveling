# Decisions (16 to 18 Dec 2026)

Owner decided unless marked "agent call". Change a row only with the owner's OK and a new date.

| # | Decision | Why / note |
|---|---|---|
| 1 | Site is Koko Traveling, personal Bali blog, one owner, $0 | Owner's answers in the old files. No bookings, payments, visitor login, comments, visitor AI chat in v1. |
| 2 | Name spelled "Traveling" (one L); structured data `alternateName: "Koko Travelling"` | Owner prefers one L; two-L searches still match. |
| 3 | Astro + React islands; Cloudflare Pages; Supabase Free | From the files; Next.js dropped. |
| 4 | One new backend (Pages Functions + Supabase); old Worker dropped, old schema is reference | Owner: new backend if better. |
| 5 | Domain: free `pages.dev` for now. Paid domain only if the China test fails and the owner approves a budget | Cloudflare says Pages is not available in mainland China because of the `pages.dev` certificate (checked 17 Dec). |
| 6 | Repo private | Hides admin map and prompts. Free Action minutes for private repos: UNVERIFIED. |
| 7 | Hero = short film cut into frames, played by scroll on a canvas. Stand-in frames until the film exists; production build blocked while placeholder | Owner chose frame sequence. |
| 8 | Film is landscape 16:9. Temporary source 1280 x 720. Final film at least 1920 x 1080 (4K better), subject in centre 40% | Phone shows a portrait crop. No upscaling. |
| 9 | Choice gate on Home only: Start the walk / Skip to stories. Scroll locked until a choice (by JS only). No header navigation; draggable floating menu, hidden until a choice on Home, visible from first paint on other pages | Owner. Builder-check fix for inner pages. |
| 10 | Contacts icon-only: WhatsApp, WeChat, LINE, Telegram (all four). IDs in `src/config/site.ts` | Owner. |
| 11 | Below the hero: trail line, original animated rider that keeps idle animation, morning to dusk colour | Owner. |
| 12 | Home order: Stories, Events, Videos. Shortlists only (5 / 4 / 4), full lists on own pages | Owner. Counts are an agent call. |
| 13 | Events: calendar with day count badges (hidden at zero); click a day opens up to 3 events, click again hides; chips for weekend, weekdays, month, area | Owner. Panel beside calendar on tablet and desktop, bottom sheet on phone: agent call. |
| 14 | Stories: auto-rotating showcase. Videos: marquee row (desktop drift, phone swipe) + ambient loop on the featured card + counters. No sort controls except Events | Owner chose the four types. One large moving block at a time: agent call. |
| 15 | Console: mostly charts, pies, graphs; most widgets 3D look; globe (`cobe`) same size as other cards; drag-swap with auto-tidy; "Control and logs" widget | Owner. Real WebGL limited to globe + 2 or 3 widgets, max 2 live on phones: agent call. |
| 16 | Admin login: password only, day prefix (`THU_...`, Bali time), TOTP second step, alert on 3rd failed try and on every success, passphrase 16+ characters, lockout delays | Owner plus agent guards. Prefix adds little; the passphrase is the strength. |
| 17 | File-change monitor: hash list per build, watcher about 4 times a day, unknown scripts, CSP reports, alerts to private Telegram and the console log. Detects, does not prevent | Owner wanted to see injected files. |
| 18 | AI helper: writing and Chinese helper, site watcher, weekly note. Cloudflare Workers AI free models first, Gemini backup for published text. Never autonomous | Owner picked. No live code editor; Phase 9 uses branch and preview. |
| 19 | Chinese: Simplified at `/zh/` now. `/zh-tw/` Traditional first after launch (OpenCC). Owner reads Chinese and approves | Taiwan readers use Traditional. |
| 20 | Music: one short instrumental loop with volume control, lazy, off on Save-Data; drop it if heavy | Owner. Track source: owner chooses from licensed list. |
| 21 | Banner slots prepared, hidden when empty, own images only, "Sponsored" label, no ad networks | Owner may use later. |
| 22 | AI crawlers: allow search and answer bots, block training bots, block spam. GEO package (structured data, IndexNow, webmaster tools, authorship). `llms.txt` optional | Google's John Mueller said in June 2025 no AI system uses llms.txt. |
| 23 | Cookie notice: small "no tracking cookies" notice plus privacy page; full consent banner only if a tracker is added | Agent call. |
| 24 | Launch content: a few clearly marked samples from public information; production build blocked while any sample exists | Owner. |
| 25 | One git branch per phase, pull request merge after gate evidence, `STATUS.md` shows the phase | Owner. Works with Freebuff and any other free model. |
| 26 | Soft launch without the film is possible with `HERO_MODE=nowalk` set on purpose | Agent call. |
| 27 | Anti-idle: daily real read/write on a `heartbeat` table, run by two separate schedules (GitHub Action and Cloudflare Cron Trigger, 12 h apart); Telegram alarm if both are older than 48 h; one real commit at least every 45 days | Supabase Free pauses after 7 days of low activity; GitHub disables scheduled workflows after 60 days without commits (documented for public repos, private UNVERIFIED). Checked 18 Dec. |
| 28 | One new chat per phase (not a fork of a finished phase); state lives in git and `STATUS.md`; one standard prompt and handoff rules in `docs/PHASE-PROMPTS.md`; stronger model for login, integrity, frame engine; reviewer differs from builder in Phase 5 | Owner uses Freebuff with a 5 hour limit and model switches. How Freebuff forks a chat is UNVERIFIED. |

## Open
- China test: tester, domain budget, pass rule (proposed about 5 s on a mainland phone), result.
- Real contact IDs, final film date and format, music track, trusted event sources (Phase 8).
- Free-tier numbers to re-check on the build day (`docs/UNVERIFIED.md`).
