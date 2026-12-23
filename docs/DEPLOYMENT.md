# Deployment architecture and release flow (V2)

## Target architecture

- **Astro static build:** public pages are prerendered to HTML/CSS/JS so event content is crawlable and not dependent on a client-side API for first paint.
- **Cloudflare Workers Static Assets:** serves the generated `dist/` output.
- **Cloudflare Worker API:** handles small same-origin `/api/*` operations and a scheduled daily rebuild trigger. Keep CPU use low; no server-side image processing or heavy rendering.
- **Supabase:** Postgres, Auth, Storage and RLS. Public build reads only published content; admin changes use the owner's AAL2 session and RLS.
- **GitHub Actions:** tests, builds and deploys. Keep the repository private. Check the account's included minutes before relying on frequent builds.

Use current official Astro/Cloudflare documentation. A static Astro build does not need an Astro Cloudflare adapter if it is deployed as static assets; a Worker can bind `ASSETS` and handle API routes. If the implementation later uses Astro SSR, re-evaluate the current `@astrojs/cloudflare` adapter and its requirements rather than mixing deployment models.

## Existing Worker inspection is mandatory

The owner supplied `https://koko.yoursmileistheremedy.workers.dev/`. It returned `Hello World!` during review, but that does not show which account settings, bindings, scripts, routes or build method are configured. In Phase 0, inspect in the Cloudflare dashboard/CLI without exposing secrets:

- Cloudflare account and Worker name.
- `workers.dev` subdomain and route settings.
- Existing script/source and deployment history.
- Static Assets binding (if any), `wrangler` config and compatibility date.
- Environment variables/bindings names only; never print secret values.
- Cron Triggers, logs, preview settings and Git connection.

Do not overwrite the existing Worker until the owner confirms it is the intended target and a rollback/export exists.

## Build and deploy workflow

1. Owner edits events/stories in the admin. Changes are saved as drafts or pending review.
2. Owner verifies source and details, selects the event publication state and presses **Publish changes**.
3. Supabase RLS checks owner identity and AAL2. The admin then calls a same-origin Worker endpoint with the active session token.
4. Worker validates the session, allowlisted owner and AAL2, then uses a narrow GitHub fine-grained token to dispatch the private repository's `deploy.yml` workflow. Token is stored only as a Worker secret and grants only the permissions needed to dispatch that workflow.
5. GitHub Actions checks out the locked code, installs dependencies, runs typecheck/lint/unit/database policy checks, builds Astro using the public Supabase key, validates no sample content, and deploys `dist/` + Worker using Wrangler.
6. A single Cloudflare Worker Cron Trigger dispatches a daily rebuild in Bali time so date-relative “Today/This weekend” content and past-event visibility stay current. It must not run a fake database heartbeat.
7. After deployment, workflow records build SHA/time and sends a minimal owner notification. Keep the previous known-good Worker version available for rollback.

If the GitHub API token or dispatch permission cannot be used within the free setup, use an owner-clicked GitHub workflow dispatch as a documented manual fallback. Never place a GitHub token in browser code.

## Static content and freshness

- Public event/story pages are generated from published content at build time. Public queries use only published, non-sample data.
- Show a visible “Updated” timestamp derived from the last successful build or event verification, not a fake “live” label.
- A failed build must not replace the last known-good deployment.
- When the database is unavailable, existing static pages continue to work. Admin writes and new contact messages may be temporarily unavailable with a clear message.
- No runtime call to Supabase should be required just to read the first screen or the event page's primary content.

## Cloudflare Worker configuration outline

A static-asset Worker config should bind the Astro output directory (for example `./dist`) as `ASSETS`. Route `/api/*` and scheduled events to Worker code; otherwise return the asset binding response. The exact `wrangler.jsonc` schema, compatibility date and static asset routing options must be checked against the current Workers documentation during Phase 1.

Do not blindly copy old Pages Functions examples. Do not use `run_worker_first` for all static routes; keep static asset requests on the static asset path so they do not consume Worker invocation quota unnecessarily.

## Zero-cost guardrails

- Keep `workers.dev`; do not buy a custom domain or Cloudflare China Network service.
- Do not enable Workers Paid, Supabase Pro, paid GitHub features, paid image/CDN tools or paid AI APIs.
- Worker static asset requests and Worker script/API requests have different billing/quota treatment. Monitor the current plan and usage.
- Recheck Cloudflare, Supabase and GitHub free-tier quotas before launch and whenever they change.

## Mainland China test

China accessibility is best-effort only. Test the actual deployed hostname, first paint, event list, forms and language switch from more than one mainland location/network where possible. A Cloudflare `workers.dev` hostname is not a guarantee of reachability. Under the strict $0 budget, do not buy a domain or paid China entitlement if the test fails. Record exact failures and reduce reliance on blocked external assets.

## Release gates

- Phase 1: preview deployment with static assets and a working `/api/health` endpoint; no production overwrite.
- Phase 3: content publishing in preview; public HTML includes event content; draft not public.
- Phase 5: no open high security issue; restore test; responsive/performance/accessibility evidence.
- Phase 6: owner publishes and unpublishes an event, verifies source status changes, sees the homepage spotlight update, and completes rollback exercise.

## Phase 1 implementation status (22 December 2026)

### Worker and static assets

- `wrangler.jsonc`: `name: koko-v2-preview` (preview only; production `koko` is not targeted), `main: worker/index.ts`, `compatibility_date: 2026-12-22`, `assets.directory: ./dist`, `assets.binding: ASSETS`, `assets.run_worker_first: ["/api/*"]`, `assets.not_found_handling: "404-page"`, `observability.enabled: true`. No routes, custom domains or Cron Triggers are configured in Phase 1.
- `worker/index.ts` handles `GET|HEAD /api/health` (JSON `{status, service, version}`; 405 for other methods), returns JSON 404 for other `/api/*` paths, and falls back to `env.ASSETS.fetch` for non-API requests. Errors return a generic JSON 500 and are logged through `worker/lib/log.ts` with redaction.
- Static responses get headers from `public/_headers` (CSP without inline or third-party origins, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, COOP). API responses get their own strict headers in `worker/lib/http.ts`. Re-check `public/_headers` whenever a later phase adds scripts, inline styles or external origins.
- `public/.assetsignore` excludes env files, source maps and OS files from upload if they ever appear in `dist/`.
- Local verification with Wrangler 4.176.2: `wrangler deploy --dry-run` read 11 asset files and bound `env.ASSETS`; `wrangler dev` served `/en/`, `/zh/`, `/` and the 404 page without invoking Worker code (no `worker_fetch` log line), while `/api/health` logged `worker_fetch` and returned the health JSON. `_headers` and `.assetsignore` are not served as assets.

### Security headers and CSP policy

The current CSP is `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. The Phase 1 build has no inline scripts, no inline styles and no external origins (`build.inlineStylesheets: 'never'`, system fonts). Update this list together with the first inline script/style or external origin, and verify with `wrangler dev`.

### Preview deployment setup (owner action, manual dispatch only)

`.github/workflows/deploy.yml` runs only on manual `workflow_dispatch` with input `confirm=deploy-preview`, on `main` or `phase/1-scaffold`, behind the GitHub environment `preview`. It calls `ci.yml` first; a failed validation job blocks the deploy job.

Owner setup in the GitHub repository (values never go in chat or Git):

1. Settings → Environments → New environment `preview` → add yourself as a required reviewer; restrict deployment branches to `main` (and `phase/1-scaffold` during Phase 1 if wanted).
2. Create a Cloudflare API token (My Profile → API Tokens → Create Token → Custom token) with the narrowest scope: Account → Workers Scripts → Edit. If Wrangler asks for account lookup, add Account → Account Settings → Read for the same account only.
3. Add repository (or `preview` environment) secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
4. Optional: add environment variable `PREVIEW_HEALTH_URL` = `https://koko-v2-preview.<your-subdomain>.workers.dev/api/health` so the workflow runs the health check after deploy.
5. Actions → "Deploy preview Worker" → Run workflow → branch `main` or `phase/1-scaffold`, input `deploy-preview` → approve the `preview` environment.

Notes:

- A new Worker `koko-v2-preview` does not inherit variables or secrets from `koko`. Phase 1 needs none. Add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the preview Worker only when a feature reads them, and never store secret/service-role keys in it.
- To validate the target check locally: `npx wrangler deploy --dry-run --outdir .wrangler/dry-run` prints `env.ASSETS` and exits before uploading.
- Production `koko` remains untouched. Changing `name` to `koko` requires the deferred Phase 0 Worker inspection, rollback review and explicit owner approval.

### GitHub Actions allowance

CI runs on pull requests to `main`, on manual dispatch, and when called by the deploy workflow. It has two jobs: `app` (format, Biome lint, strict typecheck, unit tests, i18n, build, wrangler dry-run, gitleaks, OSV Scanner) and `database` (migrations + pgTAP on the Supabase Postgres 17 image). No scheduled workflow exists in Phase 1. Check GitHub Billing → Actions for the private repository allowance before adding more workflows; do not enable paid overage.
