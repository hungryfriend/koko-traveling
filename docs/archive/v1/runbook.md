STUB: operations runbook. Grows from Task 1.5 (heartbeat), Task 3.7 (login), Task 3.12 (integrity), Task 6.2 (rollback).

# Runbook

## Sections to write
- Supabase says "project will be paused" or "is paused": Dashboard, select the project, Resume project. Treat 90 days as the restore limit.
- GitHub says a workflow was disabled: Actions tab, the workflow, Enable workflow. Make one real commit at least every 45 days.
- Reset the admin login: where the reset secret lives (Cloudflare), exact steps.
- Integrity alert: what it means, how to check commit history, Cloudflare deploy log and admin audit log. It detects tampering; it does not prevent it.
- Roll back a bad deploy.
- Restore a backup.
