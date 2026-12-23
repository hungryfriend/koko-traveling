# Koko Traveling — V2 project brief

**Version:** 2.2  
**Spec date:** 22 December 2026  
**Status:** Blueprint only. The supplied ZIP contains specifications and mockups, not the application source code.

## Product in one sentence

Koko Traveling is an event-first Bali and Indonesia discovery journal: people should immediately understand what is happening, when, and where; later it can also present the owner's travel services and prices, while all enquiries, booking arrangements and payments remain manual and outside the website.

## Current deployment reference

Owner-supplied URL: <https://koko.yoursmileistheremedy.workers.dev/>. It was checked during the V2 review on 21 December 2026 and returned `Hello World!`, not the supplied mockup. Treat it as an existing Cloudflare Worker endpoint to inspect, not as proof that the application or Static Assets are already configured. Do not overwrite or delete it until the owner confirms the Cloudflare account, Worker name, and whether it is safe to replace.

## Read order for every coding session

1. `AGENTS.md` — non-negotiable coding, security, product and design rules.
2. `STATUS.md` — current phase, task, branch and next action.
3. `docs/DECISIONS.md` — decisions already approved by the owner. Do not reopen them without asking.
4. `docs/UNVERIFIED.md` — current facts that must be checked before relying on them.
5. `docs/PHASE-PROMPTS.md` — agent workflow and phase prompt.
6. `docs/koko-master-plan.md` — read the global constraints and only the current phase.
7. Read `docs/koko-design.md`, `docs/DESIGN.md`, `docs/MOBILE-DESIGN.md`, `docs/DATA-MODEL.md`, `docs/SECURITY.md` and `docs/DEPLOYMENT.md` when the current task points to them. Mobile implementation must follow `docs/MOBILE-DESIGN.md`, not just a scaled desktop screenshot.

`docs/archive/v1/`, `mockups/v1-reference/` and `mockups/archive/v2-low-fidelity-wireframe/` are preserved for history only. They are **not active instructions**. In particular, the old scroll-lock gate, Pages deployment, password day-prefix, AI helper and old dashboard requirements are superseded by V2. The prior light/cream homepage concept is not the selected palette: use the three active references in `mockups/v2-selected-design/` for their separate purposes.

## What is in this package

- Product and experience design, including the selected **Island Field Journal — Dark Edition** visual direction.
- Selected concept references: dark visual theme from reference 02, desktop homepage content composition from reference 01, and phone screen composition from reference 03. `docs/MOBILE-DESIGN.md` defines mobile behavior and acceptance criteria.
- A revised full-stack architecture and phase plan.
- Event-first database and admin workflow specification.
- Authentication, RLS, backup, deployment, privacy and mainland-China testing requirements.
- Retired low-fidelity SVG wireframes retained under `mockups/archive/v2-low-fidelity-wireframe/` for history only. They are not approved visual references.
- Original V1 documents and mockups retained in an archive for comparison.

## Selected visual references (V2.2)

The owner selected a combination of desktop visual/layout references plus a dedicated mobile reference. Use each only for its assigned role:

- `mockups/v2-selected-design/02-dark-visual-theme-reference.png` — **visual skin**: dark/black jungle palette, cinematic imagery, gold/brass accents, dark enamel controls and dark calendar surfaces.
- `mockups/v2-selected-design/01-content-layout-reference.png` — **desktop content composition**: left headline, right featured-event card, functional date rail, category strip and “Up next” event cards. Do not copy its cream palette.
- `mockups/v2-selected-design/03-mobile-layout-reference.png` — **mobile composition**: Home, Events/Agenda, Event Detail and Menu.
- `mockups/v2-selected-design/REFERENCE-GUIDE.md` — desktop reference reconciliation rules.
- `mockups/v2-selected-design/MOBILE-REFERENCE-GUIDE.md` and `docs/MOBILE-DESIGN.md` — mobile visual and functional rules.

All event names, dates, venues and prices displayed in the generated references are illustrative, not verified facts. The older SVG/PNG wireframes under `mockups/archive/v2-low-fidelity-wireframe/` are retired and must not be used as visual guidance.

## First action — owner-approved Phase 1 start (22 December 2026)

The owner has chosen to defer the screenshot-based inspection of the existing Cloudflare Worker and proceed to Phase 1. Start `phase/1-scaffold` using `docs/PHASE-1-EXECUTION-HANDOFF.md`. The private repository `hungryfriend/koko-traveling` already exists and is the source of truth; do not create another repository. Inspect its current contents and working tree before editing. Preserve Freebuff-generated work unless it is demonstrably obsolete and the reason is documented.

This deferral authorizes scaffold/local testing only. Do **not** overwrite or deploy to the existing `koko` Worker. The first remote deployment must use a separate preview Worker named `koko-v2-preview`. Complete the deferred Worker inspection and remaining Phase 0 account/free-tier checks before production deployment. Never include secrets in Git, prompts, screenshots or chat.

## Phase 1 local quickstart (22 December 2026)

- `npm ci` — install locked dependencies.
- `npm run verify` — format check, Biome lint, strict typecheck, unit tests, i18n check, Astro static build.
- `npm run build && npm run cf:dev` — local Worker at `http://127.0.0.1:8787` (`/en/`, `/zh/`, `/api/health`).
- `npx wrangler deploy --dry-run --outdir .wrangler/dry-run` — validate Worker config without uploading.
- `bash scripts/db/local-test.sh` — migrations + pgTAP RLS/grant tests on the Supabase Postgres 17 container.
- Backup/restore, preview deploy and owner setup: `docs/DEPLOYMENT.md`, `docs/runbook.md`, `docs/OWNER-GUIDE.md`.
- Never commit `.dev.vars`, `.env*`, tokens or backup files.
