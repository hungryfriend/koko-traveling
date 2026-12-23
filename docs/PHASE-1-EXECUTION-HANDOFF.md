# Phase 1 execution handoff — Koko Traveling V2.2

**Date:** 22 December 2026  
**Repository:** `hungryfriend/koko-traveling` (private; created by Freebuff)  
**Branch:** `phase/1-scaffold`  
**Budget:** US$0 absolute  
**Scope:** Phase 1 only; do not start the design system or event application phases.

## Confirmed owner decisions and environment

- Use the existing private repository. Do not make a new repository. Inspect and preserve Freebuff-generated work before edits.
- Owner has chosen to defer the existing Cloudflare Worker screenshot/deployment inspection and proceed with Phase 1. This waiver is for scaffold/local testing only.
- Existing Worker `koko` at `https://koko.yoursmileistheremedy.workers.dev/` must not be overwritten or used for the initial preview deployment.
- First remote preview, if needed and approved, must be a separate Worker named `koko-v2-preview`.
- A new preview Worker will not inherit variables from the existing `koko` Worker.
- Supabase is a new, empty Free project in Singapore (`ap-southeast-1`). The owner has updated `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` on the existing `koko` Worker. Do not copy their values into Git. Request the owner to configure the preview/build environment locally in Cloudflare/GitHub settings when needed.
- No database tables or Storage buckets have been created yet. Build them through reviewed SQL migrations, not manual one-off Table Editor actions.
- The GitHub repository is private. Before adding frequent Actions workflows, check included minutes/artifact limits for the owner's plan. Do not enable paid features.

## Safety rules

1. Start with `git status`, branch and repository tree. Never discard uncommitted changes.
2. Do not overwrite or remove the Freebuff scaffold without proving it conflicts with V2.2 and documenting the reason.
3. Do not commit `.env`, `.dev.vars`, `.env.*` files with real values, database passwords, Supabase secret/service-role keys, Cloudflare tokens, GitHub tokens or Telegram tokens.
4. Do not deploy to `koko` or the owner's existing URL.
5. Do not run destructive migrations against the Supabase project. Prefer local Supabase tests, then apply reviewed initial migrations to the empty Singapore project with owner approval.
6. Keep Worker static assets as the asset-first default; route only `/api/*` to Worker code. Avoid invoking Worker code for every static file.
7. Do not add paid services, paid domains, paid APIs, AI APIs or trials.
8. Do not mark a check complete without command output or other evidence.

## Task execution

### 1.1 Repository and quality foundation

- Inspect current repository tree, current branch, uncommitted changes, existing `package.json`, lockfile and workflows.
- Preserve working Freebuff files; reconcile naming and architecture before editing.
- Establish Node version and package manager. Use npm unless the repository already consistently uses another package manager.
- Add strict TypeScript, formatting/lint, type-check, unit-test and production build scripts.
- Add secret scanning and dependency vulnerability scanning. Ensure a fake test secret is detected without committing real credentials.
- Check what GitHub Actions free allowance is available to the private repository. Keep CI narrow and avoid redundant runs.

### 1.2 Astro static app and language foundation

- Astro static output; do not add SSR adapter by default.
- Add React integration only if existing requirements need interactive islands; keep static HTML the default.
- Add `/en/` and `/zh/` route skeletons, shared dictionaries, canonical/hreflang and language switching.
- Root `/` should redirect or resolve to English without making JavaScript mandatory.
- Add an i18n checker that fails for missing Chinese UI strings unless an explicit English fallback is declared.

### 1.3 Cloudflare Worker Static Assets and API

- Add `wrangler.jsonc` with `main`, compatibility date, `assets.directory: ./dist`, `assets.binding: ASSETS`, and `run_worker_first: ["/api/*"]` (validate syntax with current Wrangler schema).
- Add Worker entrypoint and `/api/health`, with method/path behavior and no account details or secrets in response.
- Static assets should be served through the `ASSETS` binding without unnecessary Worker execution.
- Create/verify `.gitignore`, `.assetsignore` if needed, and local `.dev.vars.example` containing names/placeholders only.
- Use `wrangler dev` for local testing first. First remote deployment must target `koko-v2-preview`, never `koko`.

### 1.4 Supabase baseline

- Set up Supabase CLI config and initial versioned migration structure.
- Create private `app_private` schema and owner allowlist table as specified in DATA-MODEL/SECURITY.
- Enable RLS on all exposed tables and set explicit grants/revokes.
- Do not add an owner UUID yet; owner Auth user must be created deliberately first. No public self-enrolment.
- Add SQL tests for anonymous, authenticated non-owner, owner AAL1 and owner AAL2. Test grants and RLS together.
- Keep the actual publishable key and URL in environment settings; keep secret keys out of client code.

### 1.5 CI and deploy workflows

- PR validation runs lockfile install, format/lint, typecheck, unit tests, i18n check, secret scan, dependency scan and Astro build. Database tests may run against a local Supabase stack if the runner quota supports it.
- Deploy job only runs on an explicit protected/manual dispatch or the approved preview branch after validation.
- Use a narrow Cloudflare API token in GitHub Actions secrets. Never store it in the Worker or repository.
- A deliberately failing test must prevent deployment.
- Do not deploy production.

### 1.6 Operational baseline

- Add safe Worker error logging with redaction and `/api/health` monitoring.
- Add Postgres logical backup and Storage object export/list/download scripts. Never include secrets in logs.
- Document temporary retention of GitHub artifacts and an offline owner copy.
- Demonstrate restore to a local/scratch environment before claiming backup acceptance.
- Do not create fake keepalive writes to prevent Supabase pausing.

## Phase 1 gate evidence

Phase 1 is complete only when all applicable evidence exists:

- [ ] Repository is on `phase/1-scaffold`; current work is committed and a draft PR is open.
- [ ] `package-lock.json` is committed and `npm ci` succeeds from a clean checkout.
- [ ] Format/lint, strict typecheck, unit tests, i18n checks, security scan and production build pass.
- [ ] Astro `/en/` and `/zh/` static pages render.
- [ ] Wrangler validates config; `ASSETS` serves static files; Worker `/api/health` returns healthy JSON.
- [ ] Preview deployment, if performed, uses `koko-v2-preview`; existing `koko` remains untouched.
- [ ] Supabase migrations apply in local test environment; RLS/grant tests cover anon, non-owner, owner AAL1 and AAL2.
- [ ] CI blocks a deliberately failing check.
- [ ] Database and Storage backup/restore procedure is documented and restore evidence is captured.
- [ ] No real secrets appear in Git history, build artifacts or client bundles.
- [ ] `STATUS.md` records actual pass/fail/blocked items, known gaps and next exact step.

Do not merge the PR. The owner reviews the gate and merges manually.
