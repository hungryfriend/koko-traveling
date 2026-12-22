# Operations runbook (V2)

## 1. Before every production deploy

- Check the pull request and CI evidence.
- Confirm the target Worker name and environment.
- Confirm no sample event, placeholder or unlicensed media is included.
- Confirm environment secret names are present without printing secret values.
- Keep the most recent known-good deployment/version available for rollback.

## 2. Failed deployment

1. Open the GitHub Actions workflow and read the failing step.
2. Do not rerun endlessly if the error is caused by quota, secret or environment configuration.
3. Keep the existing live version serving traffic.
4. Fix on the branch, rerun CI, then redeploy through the approved workflow.
5. Record the cause and fix in the pull request/incident note.

## 3. Roll back a bad Worker deploy

1. Open Cloudflare dashboard → Workers & Pages → the Koko Worker → Deployments/Versions.
2. Identify the last known-good deployment by build SHA/time.
3. Roll back using the currently supported Cloudflare version rollback action or redeploy the known-good Git commit through GitHub Actions.
4. Verify home, event listing, event detail, language paths and `/api/health`.
5. Record rollback time and reason. Reopen the faulty deployment only after the issue is fixed.

Exact dashboard labels can change; verify the current UI in Phase 1 and update this runbook with screenshots.

## 4. Supabase says the Free project is about to pause or is paused

Supabase Free projects may pause after a week of low activity. Do not rely on artificial heartbeat writes to prevent it.

- If a warning email arrives, log in to Supabase dashboard and inspect the project status.
- If paused, open the project and use the supported Resume project action.
- Supabase currently documents a one-year restoration window for paused projects. Recheck official documentation when needed.
- After resume, verify database access, Auth, Storage objects, Worker API and public static site.
- If recovery is not possible, follow the restore/migration procedure below.

## 5. Backup policy — database AND media

Supabase Free does not include automatic daily backups. Database dumps do not contain Storage object bytes. Maintain independent exports from the owner's machine or a secure session:

- Database (schemas `public` + `app_private`, data and grants):
  `SUPABASE_DB_URL='postgresql://...' bash scripts/backup-db.sh backups/db-<UTC-date>`
  Output: `db.dump` (pg_dump custom format, checked with `SHA256SUMS`). Auth users and Storage objects are not in this dump.
- Storage (object bytes + bucket settings + manifest with SHA-256 per object):
  `SUPABASE_URL='https://<ref>.supabase.co' SUPABASE_SERVICE_ROLE_KEY='<secret>' node scripts/backup-storage.mjs --out backups/storage-<UTC-date>`
- Keep the connection string and service-role key in environment variables only. Never echo them, paste them into logs or commit `backups/` (gitignored).
- Weekly: run both. Monthly: owner copies `backups/` to an encrypted local/offline drive that the owner controls, verifies `sha256sum -c SHA256SUMS` and the storage manifest, then removes old copies from the machine.
- GitHub Actions artifacts (if added later) are temporary and subject to GitHub retention limits; they are **not** a permanent archive. Encrypt before any upload and keep the key outside the artifact.
- Before a schema migration or destructive edit: take an on-demand backup.
- At least quarterly: run the restore procedure below into a scratch environment and record the result.

Do not say “backup succeeded” when only the SQL dump ran. Database rows and Storage file bytes must both be included.

## 6. Restore procedure

1. Use a scratch Supabase Free project or a local Supabase Postgres container (never production; never create extra paid projects).
2. Verify the backup checksum; `scripts/restore-db.sh` does this automatically when `SHA256SUMS` exists.
3. Restore the database: `RESTORE_DB_URL='postgresql://...' bash scripts/restore-db.sh backups/db-<date>`
   - The script **drops `public` and `app_private` in the target** and then restores them from the dump. Use a fresh or scratch target only.
   - Hosts containing `supabase.co` / `supabase.com` are refused unless `ALLOW_REMOTE_RESTORE=1` is set on purpose for the scratch project.
4. Re-apply Storage policies on the scratch project: run `supabase/migrations/20261222000400_storage_policies.sql` against it (the dump covers `public` + `app_private`; Storage policies live in the `storage` schema and are not part of the database dump). The migration is idempotent for policies and upserts the private `media` bucket.
5. Restore Storage objects: `SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/restore-storage.mjs --in backups/storage-<date>`. The script verifies local checksums before upload, creates/updates buckets from the manifest, and re-downloads every object to verify checksums.
6. Recreate or verify the owner Auth user and TOTP enrolment manually (Auth users are not in the database dump), then verify `app_private.admin_users`, grants, RLS and storage policies as in `supabase/tests/`.
7. Compare row counts, category seed count, policy count, asset counts and checksums before switching anything. Do not switch production until the owner approves and the target free plan is confirmed.

Restore evidence recorded 22 December 2026 (local scratch demo, not production):

- Source: Supabase Postgres 17 container with all five migrations and one test place + event. `scripts/backup-db.sh` wrote `db.dump` (70,049 bytes) and `SHA256SUMS`.
- Target: fresh Supabase Postgres 17 container. `scripts/restore-db.sh` restored it; checks: `places=1 events=1 categories=11 tables_rls=11 enums=7`, and role `anon` saw 1 published event and 1 place. The 42 `public`/`app_private` policies were restored; Storage policies are re-applied separately as in step 4.
- Guards: restore refused a `*.supabase.co` host (exit 3) and a tampered dump failed the checksum check (exit 4).
- Storage: `backup-storage.mjs`/`restore-storage.mjs` round-trip, tamper rejection, path-traversal rejection and checksum verification pass against a local Storage API test double in unit tests (`tests/unit/storage-scripts.test.ts`). A real hosted Storage restore is not yet performed because the Singapore project is empty and no credentials are stored on the build machine.

## 7. Admin MFA recovery

- Use Supabase Auth's supported recovery/password reset process.
- If the authenticator device is lost, use the recovery method the owner configured in Supabase Auth; if no recovery method exists, follow Supabase's current admin recovery process.
- Never ask the owner to send a TOTP secret, recovery code or password to chat.
- Re-enroll TOTP and verify AAL2 after recovery. Update the owner's private recovery checklist.

## 8. Contact form and Telegram alert

- If an alert does not arrive, check Worker logs for a redacted error and verify the Telegram secret exists in Worker settings.
- Never paste the bot token or message body into logs.
- Contact form remains usable with server validation/honeypot if an optional anti-bot vendor is unavailable.
- Review and delete closed messages under the approved retention period.

## 9. China access issue

Follow `docs/china-test.md`. Do not buy a domain, paid proxy or paid China Network. Record failure, remove avoidable third-party dependencies and state the limitation honestly.

## 10. Zero-cost check

At each release, verify Cloudflare, Supabase and GitHub plan/usage dashboards. Do not enable paid plans, overage or trials. If any service indicates that the next action will incur a charge, stop and ask the owner for a no-cost fallback.

## 11. Health monitoring

- Health endpoint: `GET <site-or-preview-origin>/api/health` returns `{"status":"ok","service":"koko-traveling","version":"0.1.0"}` with `Cache-Control: no-store`.
- Check with `node scripts/check-health.mjs <health-url>` (or `HEALTH_URL=...`). Exit 0 = healthy, 1 = failed, 2 = usage. It prints only status, service, version and time.
- Run it after every preview or production deploy (the deploy workflow runs it when `PREVIEW_HEALTH_URL` is set) and from an owner-side reminder at least weekly. Add an external free uptime monitor only if it is genuinely free and does not ask for a card.
- Worker errors are logged as JSON (`request_failed`, `api_not_found`, `worker_fetch`) with tokens, cookies, keys and email addresses redacted by `worker/lib/log.ts`. Logs contain the request path only, never query strings, headers or IP addresses.
- An owner notification path (for example a Telegram message) is not implemented in Phase 1; do not add a bot token until the owner approves and enters it as a Worker secret.

## 12. Local development and Phase 1 checks

- `npm ci` installs locked dependencies. `npm run verify` runs format check, Biome lint, strict typecheck (`astro check` + worker `tsc`), unit tests, i18n check and the production build.
- `npm run build && npm run cf:dev` runs the local Worker with static assets at `http://127.0.0.1:8787`.
- `node scripts/check-health.mjs http://127.0.0.1:8787/api/health` checks the local health endpoint.
- `npx wrangler deploy --dry-run --outdir .wrangler/dry-run` validates the Worker config and target name without uploading.
- `bash scripts/test-secret-scan.sh` confirms gitleaks detects a synthetic (non-real) token.
- Database tests: `bash scripts/db/local-test.sh` runs migrations + pgTAP on the Supabase Postgres 17 container with stubbed `auth.jwt()`/Storage tables (`scripts/db/local-test-bootstrap.sql`). On a machine where `npx supabase start` works, use `npx supabase start` then `npx supabase test db` instead. Full `supabase start` failed on this machine under Kiri 0.3.3 (`docs/UNVERIFIED.md`).
- Never point `scripts/db/local-test.sh` or `scripts/restore-db.sh` at production or at the Singapore project without owner approval.
