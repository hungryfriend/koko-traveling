# Security specification (V2)

## Threat model

Protect the single owner account, unpublished events and stories, contact messages, public deployment, content integrity, GitHub deployment workflow, Supabase data and secrets. The site is public and event data is not confidential, but correctness and the owner's access are valuable.

## Authentication

- Supabase Auth email/password with a strong unique password (16+ characters recommended) and mandatory TOTP MFA.
- Use Supabase's native MFA enrollment/challenge/verify flow. A successful TOTP session is `aal2`.
- Remove the V1 weekday password prefix. It adds no meaningful protection.
- Allow only the owner UUID seeded in `app_private.admin_users`.
- No public sign-up UI. Disable signups if the project configuration supports it; create the one owner account deliberately.
- Use secure session handling, short-lived access token behavior as supported by the client library, refresh token rotation, logout, and session revocation/recovery instructions.
- Require re-authentication/AAL2 before sensitive actions such as changing credentials, deleting records or publishing.
- Do not create a custom password reset secret in source code. Use Supabase's supported recovery flow and document owner verification.

## Authorization

- Admin route protection is server-side and at the database layer.
- Use an allowlisted owner UUID plus `aal2` for all admin writes.
- RLS and SQL grants are both required. Enable RLS on every exposed table and explicitly revoke default privileges not needed.
- Use restrictive AAL2 policies for owner mutations where appropriate; a UI check is never enough.
- Do not put service-role secrets in browser code. Prefer the user's JWT and RLS-scoped operations.
- If a Worker endpoint performs a privileged action, it must validate the Supabase access token against Supabase Auth, verify the user UUID and `aal2`, validate the request body and enforce a narrow allowlist. No endpoint may trust a user ID sent in JSON.
- Storage buckets need public-read only for public assets. Upload/delete requires owner identity, AAL2, content-type allowlist, size cap and generated object keys.

## Secrets and supply chain

- GitHub deploy token: fine-grained token limited to one repository and only the permissions needed to dispatch the deployment workflow. Store as a Cloudflare Worker secret; never return it to the admin UI.
- Telegram bot token: Cloudflare Worker secret; use only for owner alerts. Keep alert text minimal and never include full contact messages or sensitive fields.
- Supabase URL and publishable/anon key may be public configuration; never expose a service-role key.
- Wrangler deploy token stays in GitHub Actions secrets with the narrowest available scope.
- Use Gitleaks in pre-commit and CI. Use Dependabot/Renovate only if free and suitable; run OSV Scanner and a source static-analysis tool in CI.
- Pin dependencies through the lockfile. Review major upgrades and Worker/Astro adapter changes before merging.

## Public API and forms

- Validate HTTP method, content type, payload size, allowed fields, field lengths and encoding.
- Use same-origin endpoints, strict CORS (prefer no permissive CORS), CSRF protection for cookie-authenticated mutations, and secure headers.
- Contact forms use honeypot and server-side validation. Turnstile may be an optional layer only when it is reachable and configured; mainland China support is not part of the free plan. Do not make the form depend solely on Turnstile.
- Do not force proof-of-work by default; it costs visitors battery and is not a strong authentication method. Use abuse throttling/rate limiting where the current free plan supports it, and record the exact limitation in `UNVERIFIED.md`.
- Do not persist raw IP addresses in the app. Infrastructure-level rate limiting may process connection metadata; describe privacy accurately.
- Do not expose whether an admin email exists via login errors.

## Headers and browser security

Implement and test a strict but workable Content Security Policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS when HTTPS is confirmed, and `X-Robots-Tag: noindex` for admin routes. CSP must allow only the actual required self-hosted/Supabase/Cloudflare endpoints, with nonce/hash strategy if inline scripts are necessary. Do not copy a CSP template without testing the real Astro output.

## Admin audit and contact retention

- Record admin content actions (create/update/publish/archive/delete) in `admin_audit_log` with minimal metadata.
- Never include passwords, TOTP secrets, tokens, or message bodies in audit logs.
- Contact messages are private. Define a retention period and deletion function before launch; proposed default is delete/anonymize closed messages after 180 days, subject to owner approval.

## Required security tests

1. Anonymous user cannot read drafts, contact messages, admin logs or private settings.
2. Authenticated non-owner cannot read or mutate owner content.
3. Owner at AAL1 cannot mutate content, change settings or publish.
4. Owner at AAL2 can perform only allowed actions.
5. Owner UUID cannot be forged in request body or query string.
6. Browser bundle contains no service-role key, GitHub token, Telegram token or deploy credential.
7. Storage upload cannot overwrite arbitrary paths or upload executable/script content.
8. Contact endpoint rejects oversized payloads, invalid formats, spam honeypot and unsupported methods.
9. CSRF/CORS and session expiration tests pass for the chosen auth mode.
10. Admin pages are `noindex` and are still protected when reached directly.
11. Secret scanning and dependency/security checks run in CI.
