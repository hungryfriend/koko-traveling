# Deployment architecture and release flow (V2)

## Target architecture

- **Astro static build:** public pages are prerendered to HTML/CSS/JS so event content is crawlable and not dependent on a client-side API for first paint.
- **Cloudflare Workers Static Assets:** serves the generated `dist/` output.
- **Cloudflare Worker API:** handles small same-origin `/api/*` operations and a scheduled daily rebuild trigger. Keep CPU use low; no server-side image processing or heavy rendering.
- **Supabase:** Postgres, Auth, Storage and RLS. Public build reads only published content; admin changes use the owner's AAL2 session and RLS.
- **GitHub Actions:** tests, builds and deploys. Keep the repository private. Check the account's included minutes before relying on frequent builds.

Use current official Astro/Cloudflare documentation. A static Astro build does not need an Astro Cloudflare adapter if it is deployed as static assets; a Worker can bind `ASSETS` and handle API routes. If the implementation later uses Astro SSR, re-evaluate the current `@astrojs/cloudflare` adapter and its requirements rather than mixing deployment models.

## Existing Worker inspection is mandatory

The owner supplied `https://koko.yoursmileistheremedy.workers.dev/`. It returned `Hello World!` during review, but that does not show which account settings, bindings, scripts, routes or build method are configured.

### First: confirm Worker or Pages

The owner may call the endpoint a "Cloudflare page". Verify the product type before planning any deploy; do not rely on the word "page".

| Check | Worker | Pages |
|---|---|---|
| Default hostname | `<worker>.<account-subdomain>.workers.dev` | `<project>.pages.dev` |
| Dashboard location | Workers & Pages → Worker entry with Deployments/Versions, Settings → Bindings, Triggers/Cron | Workers & Pages → Pages project with Build settings, Functions, custom domains |
| Read-only Wrangler commands | `npx wrangler deployments list --name <worker>`, `npx wrangler versions list --name <worker>` | `npx wrangler pages project list`, `npx wrangler pages deployment list --project-name <project>` |
| Deploy command in V2 | `wrangler deploy` (Worker + `ASSETS` binding) | Not used by V2 |

`koko.yoursmileistheremedy.workers.dev` has the Worker hostname shape: Worker `koko` in account subdomain `yoursmileistheremedy`. The `Hello World!` body is also the default Worker template. Confirm in the dashboard or with the read-only commands above and record the evidence.

What the answer changes:

- **Worker (expected):** the V2 plan stays as written — Astro static output served by Workers Static Assets, a small Worker for `/api/*` and Cron, deployed by `wrangler deploy` from GitHub Actions. The existing hello-world script is replaced only after owner approval and a recorded rollback.
- **Pages project:** V2 does not target Pages. Cloudflare recommends Workers with Static Assets for new static and full-stack projects. Default: build Koko on a new Worker with Static Assets and leave the Pages project untouched as rollback until the owner approves cutover. Switching V2 to Pages requires an explicit owner decision and an update to this document. Do not mix Pages and Workers deployment models.

All inspection commands are read-only. Phase 0 must not run `wrangler deploy`, `wrangler pages deploy`, or change dashboard settings.

In Phase 0, inspect in the Cloudflare dashboard/CLI without exposing secrets:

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
