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

Supabase Free does not include automatic daily backups. Maintain independent exports:

- Weekly: PostgreSQL logical dump using the supported Supabase CLI workflow.
- Weekly: export/list and download all required Storage objects, preserving object paths and metadata/credits.
- Encrypt backups before uploading to a private GitHub Actions artifact. Store the encryption key outside GitHub source and outside the artifact; never commit it.
- Use a short, documented artifact retention policy. GitHub artifacts are temporary and are **not** a permanent archive.
- Monthly: owner downloads the encrypted database + Storage bundle to a local/offline location under their control and verifies a checksum.
- Before a schema migration or destructive edit: take an on-demand backup.
- At least quarterly: restore database and media into a scratch project/local environment and verify links.

Do not say “backup succeeded” when only the SQL dump ran. Database rows and Storage file bytes must both be included.

## 6. Restore procedure

1. Create or select a scratch Supabase project within the owner's free-project allowance (do not create extra paid projects).
2. Restore database schema/data using the current Supabase CLI procedure.
3. Restore Storage buckets and objects, preserving paths, MIME types and metadata.
4. Reapply/verify Auth settings, owner user, MFA, RLS, grants, Storage policies and database extensions.
5. Test anonymous, non-owner and owner AAL2 behavior.
6. Compare row counts, asset counts and checksums.
7. Do not switch production until the owner approves and the target free plan is confirmed.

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
