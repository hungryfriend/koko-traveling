# Koko Traveling: Agent Rules

Personal travel blog about Bali. English first (`/en/`), Simplified Chinese second (`/zh/`, `zh-Hans`). ONE owner. Free tiers only. Spec: `docs/koko-design.md`. Plan: `docs/koko-master-plan.md`.

## Before you start any session
1. Read this file, `STATUS.md`, `docs/DECISIONS.md` and `docs/UNVERIFIED.md`. Session limits and handoff: `docs/PHASE-PROMPTS.md`.
2. `STATUS.md` names the current phase and task. Do only that phase. Never start the next phase before its gate has evidence.
3. Work on the phase branch (`phase/<n>-<name>`). Run `npm ci` and the test command before changing anything.
4. At the start and end of each task, update the first line of `STATUS.md`. Before stopping for any reason, commit and add `Next:` (and `Blocked:` if stuck) under it. Do not rely on chat memory.

## Never
- Paste, print, log or commit a secret. Only the Supabase publishable key reaches the browser. Contact IDs, keys and tokens are never typed into chat.
- Add a paid service, a card on file or a paid API key. Only exception: a domain, and only after the owner approves it following a failed China test.
- Auto-publish anything an AI wrote or found. Drafts wait for the owner (`pending`, `machine_draft`).
- Bypass robots.txt, bot detection or a login of another site. Skip blocked sources.
- Send contact messages, subscriber emails or any personal data to an LLM. Only public text goes to any AI.
- Store an IP address. Use Cloudflare `request.cf.country` and `request.cf.region` only. Never read `cf-connecting-ip` or `x-forwarded-for`.
- Use lorem ipsum, stock placeholders or invented numbers. Sample content must carry `sample: true`.
- Ship a production build while `hero/manifest.json` says `placeholder: true`, or while any row has `sample: true`. The only exception is the owner's deliberate `HERO_MODE=nowalk` soft launch.
- On the public site: no `backdrop-filter`, no `mix-blend-mode`, no large SVG filters, no heavy blur, no glass cards.
- Use `<video>.currentTime` for hero scrubbing. The hero is a canvas image sequence.
- Add WebSockets, SSE or Durable Objects. Poll the console every 30 to 60 s.
- Put a live code editor or deploy token in the admin. Code changes go through branch, preview and the owner's merge (Phase 9).
- Push to `main` directly. Branch, pull request, gate evidence, then merge.
- Load an ad network script. Banner slots take the owner's own image and link only.

## Always
- Mobile and tablet first. Check 360, 390, 820, 1024, 1280, 1920 px and phone landscape 844 x 390, in both languages. No horizontal scroll. Hit areas at least 44 x 44 px.
- Admin only: glass is allowed, with a solid fallback on phones (max-width 820 px) and where `backdrop-filter` is unsupported.
- Check permissions on the server and in RLS, not only in the UI.
- Read current official docs before using a platform feature. Unsure: write it in `docs/UNVERIFIED.md` with date and source.
- Add a test for each rule above that code can enforce.
- Keep both languages in step: every public string exists in EN and zh-Hans. A story without approved Chinese shows the English text with an "English" tag.
- Respect `prefers-reduced-motion` and Save-Data everywhere. At most one large auto-moving block on screen at a time. The small rider idle loop is exempt.
- Roll up raw `visits` into `visits_daily` and delete raw rows after 90 days.
- Keep the heartbeat jobs (GitHub Action and Cloudflare Cron) working. Never remove one of the two. If an alarm or a pause email appears, follow `docs/runbook.md` first.
- Report what you ran and what the output was.

## Writing rules
- Plain, specific, first person for the owner's voice. Short sentences. Real places, real prices. Never write a first-person claim the owner did not live (sample stories use a neutral voice).
- Banned: "discover", "embark", "unlock", "hidden gem", "nestled", "vibrant", "tapestry", "bucket list", "immerse", "curated", "elevate", "seamless", "journey" (as metaphor).
- No em-dash chains, no rhetorical headings, no triple-adjective lists, no emoji in headings or buttons.
- Code comments say why, not what. Commit messages: imperative, one line.

## Where things live
| Thing | File |
| :--- | :--- |
| Site name, contact IDs, socials, base URL | `src/config/site.ts` |
| Film frames, stand-in, still | `hero/manifest.json`, `hero/frames/`, `hero/still.webp` |
| Frame cut and stand-in scripts | `scripts/hero-cut.mjs`, `scripts/hero-standin.mjs` |
| Music tracks and licences | `public/music/`, `public/licences/` |
| Colours, type, spacing | `src/styles/tokens.css`, `docs/DESIGN.md` |
| Admin theme | `src/styles/admin.css` |
| Console widgets and layout | `src/admin/widgets/`, `src/admin/layout/` |
| Counters endpoint | `functions/api/collect.ts` |
| DB migrations and RLS tests | `supabase/migrations/`, `supabase/tests/` |
| Integrity monitor | `scripts/integrity-manifest.mjs`, `.github/workflows/integrity-watch.yml` |
| Daily and weekly jobs | `.github/workflows/` |
| AI event sources (Phase 8) | `config/sources.yaml` |
| Decisions, unverified facts, China test | `docs/DECISIONS.md`, `docs/UNVERIFIED.md`, `docs/china-test.md` |
| Runbook (reset admin, rollback) | `docs/runbook.md` |

## Owner guide
Keep `docs/OWNER-GUIDE.md` current. One section per task ("add a story", "approve a Chinese draft", "change the music", "swap the film", "switch on a banner", "enable the Products page", "restore from backup", "reset the admin login"), each naming the exact screen or file.
