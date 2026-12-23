Phase: 1 scaffold and platform foundation (merged) | Task: 1.6 | Branch: main | Spec: V2.2
Next: owner completes issue #2 (Phase 0 checks), sets branch protection on `main` and adds GitHub `preview` environment secrets if `deploy.yml` is wanted; decide when to apply the reviewed migrations to the empty Singapore project (Phase 3) and when to start Phase 2 (not started).

# Status

| Phase | Branch | State |
|---|---|---|
| 0 Specification and environment verification | merged (no branch) | Owner-approved partial deferral: existing Worker deployment inspection postponed. Free-tier inventory and owner MFA checks remain open in issue #2. |
| 1 Scaffold and platform foundation | merged to `main` as `7d6383a` | Implemented and tested locally (22 Dec 2026); PR #1 merged into `main` as `7d6383a` (23 Dec 2026). Preview Worker `koko-v2-preview` deployed 23 Dec 2026 and `/api/health` returned 200. Still open: GitHub `preview` environment secrets for `deploy.yml` and branch protection on `main` (see blockers). |
| 2 Visual system and components | `phase/2-design-system` (not created) | Not started (23 Dec 2026) |
| 3 Event platform and owner console | `phase/3-event-platform` | Not started |
| 4 Hero, calendar interaction and motion | `phase/4-motion` | Not started |
| 5 Test, security and performance | `phase/5-test` | Not started |
| 6 Launch and operations | `phase/6-launch` | Not started |
| 7 Traditional Chinese (`zh-Hant`) | `phase/7-tw` | After launch |
| 8 Services and price catalogue | `phase/8-services` | After launch; schema reserved and created |
| 9 Event-source research assistant | `phase/9-event-research` | Optional after launch; only if a genuinely free approach is verified |

## Current environment facts

- Repository: private `https://github.com/hungryfriend/koko-traveling`, created by Freebuff. PR #1 (`https://github.com/hungryfriend/koko-traveling/pull/1`) was marked ready and merged into `main` as merge commit `7d6383a` on 23 Dec 2026. Remote and local branches `phase/0-spec-v2` and `phase/1-scaffold` were deleted; only `main` remains. No new repository was created and no existing file was deleted.
- Existing Cloudflare Worker: `koko` at `https://koko.yoursmileistheremedy.workers.dev/` (Worker on the Free plan, confirmed 22 Dec 2026). **Not touched.** No production deployment was made.
- Preview target: separate Worker `koko-v2-preview` (`wrangler.jsonc` pins this name), deployed 23 Dec 2026 at `https://koko-v2-preview.yoursmileistheremedy.workers.dev` (version ID `a61f49c7-69ea-40d4-9d22-1ca74a46da02`). The deploy used `npx wrangler deploy` from the local `main` tree under the owner's Wrangler OAuth session, not `deploy.yml`.
- Supabase: new empty Free project in Singapore (`ap-southeast-1`). No migrations were applied to it. No owner UUID, no Storage bucket objects and no policy changes were made remotely.
- Build machine: Windows + Git Bash; Node v26.15.0, npm 12.2.3, git 2.56.1. Project tools: Astro 7.5.3, TypeScript 6.0.3, Wrangler 4.176.2, Biome 2.6.11, Vitest 5.1.2, Supabase CLI 3.7.0 (via `npx`), gitleaks v8.30.1 (Docker).
- Container runtime: Kiri 0.3.3 with the `docker` shim. `npx supabase start` failed twice under Kiri (missing image layer, then `guest agent timed out`), so `supabase test db` was not run here. Database tests ran against the official Supabase Postgres 17 image with a documented local stub (`docs/UNVERIFIED.md`).

## Phase 1 evidence (22 December 2026)

| Gate item | Result | Evidence |
|---|---|---|
| `package-lock.json` committed, `npm ci` from clean checkout | PASS | `package-lock.json` (lockfileVersion 3) committed. Clean clone at `48a45b1` on Windows: `npm ci` exit 0 (360 packages) and `npm run verify` exit 0 (format/lint 28 files, `astro check` 0 errors, worker `tsc`, Vitest 29/29, i18n 21/21, 4 pages built). Added `.gitattributes` (`* text=auto eol=lf`) so Windows checkouts match Linux CI. |
| Format, lint, strict typecheck, unit tests, i18n check, build | PASS | `npm run verify` exit 0: Biome format/lint on 28 files; `astro check` 0 errors (10 files) + worker `tsc --noEmit`; Vitest 7 files / 29 tests passed; i18n check 21 English keys / 21 Chinese entries; Astro built 4 pages. |
| `/en/` and `/zh/` static pages render | PASS | `dist/en/index.html`, `dist/zh/index.html` built with hreflang `en`/`zh-Hans`/`x-default`, canonical, language switch; `/` is a static meta-refresh + link page (no JS); 404 page built. |
| Wrangler config validates; `ASSETS` serves static files; `/api/health` healthy | PASS (local) | `wrangler deploy --dry-run`: read 11 asset files, binding `env.ASSETS`, Worker `koko-v2-preview`. `wrangler dev`: `GET /api/health` 200 JSON `{"status":"ok","service":"koko-traveling","version":"0.1.0"}` with `Cache-Control: no-store` and CSP; `POST /api/health` 405 `Allow: GET, HEAD`; `/api/nope` 404 JSON; `/en/` 200 with `_headers` CSP/HSTS/X-Frame-Options; `/zh/` 200; `/` 200; unknown path 404 page. Static requests produced no `worker_fetch` log line; API requests did. `_headers` and `.assetsignore` returned 404. |
| Preview deployment uses `koko-v2-preview`; `koko` untouched | PASS (preview, 23 Dec 2026) | Deployed from local `main` tree with `npm run build` + `npx wrangler deploy` (owner Wrangler OAuth): Worker `koko-v2-preview`, version `a61f49c7-69ea-40d4-9d22-1ca74a46da02`, uploaded 6 files. `node scripts/check-health.mjs https://koko-v2-preview.yoursmileistheremedy.workers.dev/api/health` → `OK 200 service=koko-traveling version=0.1.0`; `/api/health` body `{"status":"ok","service":"koko-traveling","version":"0.1.0"}` with `Cache-Control: no-store`; `/en/` 200 with static CSP/headers; `/api/nope` 404 JSON; production `https://koko.yoursmileistheremedy.workers.dev/` still returns `Hello World!`. `deploy.yml` was not run (GitHub `preview` environment and secrets still not set). |
| Supabase migrations apply locally; RLS/grant tests cover anon, non-owner, owner AAL1, AAL2 | PASS (local) | `bash scripts/db/local-test.sh`: 5 migrations applied as role `postgres` to Supabase Postgres 17.12.0.009; `010_rls_and_grants.test.sql` 85 assertions passed (also service_role and constraint checks). Not applied to hosted Singapore project. |
| CI blocks a deliberately failing check | PASS | Local: a temporary failing Vitest test made `npm run verify` exit 1. GitHub Actions: CI run `51222495363` on `48a45b1` passed both jobs (`App checks`, `Database tests (Supabase Postgres 17)`); earlier runs `51027038001` and `51221218663` failed at the OSV Scanner step (advisories in `css-what@7.0.0`, then `domutils@3.2.2`) and blocked the App checks job until `npm` overrides `css-what ^8.1.0` and `css-select ^7.0.0` were added (`svgo` optimization smoke test OK; `npm audit --omit=dev` 0 vulnerabilities). `deploy.yml` deploy job `needs` the `ci.yml` validation job. |
| Database + Storage backup/restore documented and demonstrated | PASS (local scratch) | DB: scratch backup + restore into a fresh Supabase Postgres 17 container matched (`places=1`, `events=1`, `categories=11`, `tables_rls=11`, `enums=7`; anon saw 1 published event; 42 `public`/`app_private` policies restored; Storage policies re-applied separately). Guards: remote Supabase host refused (exit 3), tampered dump refused (exit 4). Storage: `backup-storage.mjs`/`restore-storage.mjs` round-trip, tamper and path-traversal rejection pass in unit tests against a local Storage API test double. Hosted Storage restore not yet performed. Docs: `docs/runbook.md` sections 5–6, `docs/OWNER-GUIDE.md`. |
| No real secrets in Git history, build or client bundles | PASS (local + CI) | gitleaks v8.30.1 with `.gitleaks.toml` scanned the repository: no leaks (local and CI step). A synthetic JWT fixture in `tests/unit/redact.test.ts` is assembled at runtime so no JWT literal is committed. `bash scripts/test-secret-scan.sh`: synthetic token detected (exit 1 from gitleaks → script PASS). No `.dev.vars`/`.env` files committed; `.gitignore` excludes them and `backups/`. |
| `STATUS.md` records pass/fail/blocked, gaps and next step | PASS | This file. |

## Blockers and known gaps

- **GitHub `preview` environment for `deploy.yml` (owner action, not blocking):** the first preview deploy was done locally with Wrangler OAuth. To use the workflow, add GitHub environment `preview` with a required reviewer, secrets `CLOUDFLARE_API_TOKEN` (narrow: Account → Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`, optional variable `PREVIEW_HEALTH_URL`; then dispatch `deploy.yml` on `main` with `deploy-preview`. Steps: `docs/DEPLOYMENT.md`.
- **GitHub Actions allowance (owner check):** CI runs were observed on the draft PR (run `51222495363` passed on `48a45b1`). Confirm the private-repository Actions minutes allowance and billing settings before adding more workflows.
- **Branch protection (owner action):** require the `CI` checks on `main` in GitHub repository settings; not changed by the agent.
- **Hosted Supabase migrations (not applied):** the Singapore project is still empty. Apply `supabase/migrations/` only after owner review; owner Auth user + TOTP and the `app_private.admin_users` UUID are later Phase 0/3 steps.
- **Full `supabase test db` on this machine (environment):** `npx supabase start` failed under Kiri; CI and local tests use the Supabase Postgres 17 image with documented stubs. Re-run `supabase test db` on a machine with a working Docker stack when convenient.
- **Owner notification path (Task 1.6, deferred):** redacted Worker logging and `scripts/check-health.mjs` exist; no Telegram/other notification is wired because no token is configured or approved.
- **Hosted Storage restore:** scripts are tested against a local Storage API test double only; repeat against a scratch Supabase project once the owner applies the Storage migration.
- **Phase 0 remaining:** deferred Worker configuration/history inspection, free-tier account inventory, owner MFA confirmation on GitHub, Cloudflare and Supabase. Tracked in issue #2: `https://github.com/hungryfriend/koko-traveling/issues/2`. Complete before any production deploy.

## Phase gates

Update this file at the start and end of every task. Each pull request must include commands run, actual test output, screenshots where applicable, known gaps and rollback notes. The owner merges each phase after reviewing its evidence. Never merge to `main` or deploy to the existing `koko` Worker without explicit approval. Phase 2 has not started (23 Dec 2026).
