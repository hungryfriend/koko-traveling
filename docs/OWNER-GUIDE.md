# Owner guide (V2 outline)

This guide is completed with screenshots and exact menu names during Phase 6. Never place credentials or recovery codes in screenshots.

## Event operations

- Add a new event: title, date/time, timezone, place, category, price, source URL and verification note.
- Verify an event: open the original organizer/venue source, compare date/time/venue/price/status, then set `last_verified_at`.
- Publish event: preview English and Simplified Chinese, check mobile card, then publish and start the static rebuild.
- Change event: edit details and source; publish changes and confirm the build succeeded.
- Postpone/cancel/sell out: update the real-world event status and publish immediately.
- Archive: use the archive state; do not delete history unless required.
- Feature an event: set the featured priority and date window in Hero Control. The public hero uses the approved dark visual theme; changing a featured event changes content, not the site's colour system.
- Check stale events: work through the “Needs re-check” list before a busy weekend.

## Editorial content

- Add a story and approve its language fields.
- Add a video link and source credit; verify poster/thumbnail rights.
- Upload an image with alt text, source, license and crop instructions.
- Switch a homepage hero visual treatment without changing event facts.

## Services catalogue (after Phase 8)

- Add a service description, inclusions/exclusions, price and price basis.
- Set validity and price notes.
- Enable the catalogue only after the owner checks the live content.
- All CTAs are manual contact links; there is no website booking or payment.

## Admin and operations

- Sign in with password and TOTP.
- Publish and rebuild.
- Read deployment status and alerts.
- View and handle a contact message; delete according to retention policy.
- Download monthly backup; verify checksum.
- Restore a backup into a scratch environment.
- Roll back a bad Worker deployment.
- Recover/re-enrol MFA without sharing recovery details.

## Phase 1 preview deployment and backups (22 December 2026)

- Preview deploy: in GitHub, open the private repository → Settings → Environments → create `preview` with yourself as required reviewer. Add secrets `CLOUDFLARE_API_TOKEN` (narrow custom token: Account → Workers Scripts → Edit) and `CLOUDFLARE_ACCOUNT_ID`. Then Actions → "Deploy preview Worker" → Run workflow → type `deploy-preview` → approve. The deploy targets the separate Worker `koko-v2-preview`; the existing `koko` Worker is not touched.
- Optional: add environment variable `PREVIEW_HEALTH_URL` = `https://koko-v2-preview.<your-subdomain>.workers.dev/api/health` so the workflow checks the health endpoint after deploy.
- Supabase: the Singapore project is still empty. Do not apply the initial migrations until you approve the reviewed SQL in `supabase/migrations/`; apply them from the Supabase SQL editor or `supabase db push` with your own credentials.
- Backups (when the site has data): run the database and Storage backup commands in `docs/runbook.md` sections 5–6 from your own machine. Copy the resulting `backups/` folder to your offline/encrypted drive every month and check the checksums. Never send database passwords, service-role keys or backup files in chat.
- Do not share TOTP codes, recovery codes, API tokens or passwords with the agent or in chat.

## Owner contact settings

Enter WhatsApp, WeChat, LINE and Telegram public contact details directly in the private admin/settings interface or secure deployment configuration. Do not paste credentials or private alert bot tokens into chat. WeChat QR images should be owner-supplied and checked for exposure of personal information.
