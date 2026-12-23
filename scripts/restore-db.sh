#!/usr/bin/env bash
# Restore a scripts/backup-db.sh dump into a LOCAL or SCRATCH database.
#
# Usage:
#   RESTORE_DB_URL='postgresql://...' bash scripts/restore-db.sh <backup-dir>
#
# Safety:
# - Refuses hosts ending in supabase.co / supabase.com unless you explicitly set
#   ALLOW_REMOTE_RESTORE=1 (for a scratch Supabase project only; never production).
# - Verifies SHA256SUMS when present.
# - DESTRUCTIVE in the target: drops the `public` and `app_private` schemas
#   before restoring them from the dump. Use only a fresh or scratch database.
# - The connection string is passed to the container through the environment only.
# - Optional: KOKO_DOCKER_NETWORK=<network> for a containerised local target.
set -euo pipefail

DB_URL="${RESTORE_DB_URL:-}"
DIR="${1:-}"
if [[ -z "$DB_URL" || -z "$DIR" ]]; then
  echo "usage: RESTORE_DB_URL=postgresql://... bash scripts/restore-db.sh <backup-dir>" >&2
  exit 2
fi
if [[ ! -f "$DIR/db.dump" ]]; then
  echo "error: $DIR/db.dump not found" >&2
  exit 2
fi

if [[ "$DB_URL" == *supabase.co* || "$DB_URL" == *supabase.com* ]]; then
  if [[ "${ALLOW_REMOTE_RESTORE:-}" != "1" ]]; then
    echo "error: refusing hosted Supabase target; set ALLOW_REMOTE_RESTORE=1 only for a scratch project" >&2
    exit 3
  fi
fi

if [[ -f "$DIR/SHA256SUMS" ]]; then
  if ! (cd "$DIR" && sha256sum -c SHA256SUMS >/dev/null 2>&1); then
    echo "error: backup checksum verification failed for $DIR/db.dump" >&2
    exit 4
  fi
fi

PG_IMAGE="${KOKO_PG_IMAGE:-postgres:17-alpine}"
host_path() {
  if (cd "$1" 2>/dev/null && pwd -W >/dev/null 2>&1); then
    (cd "$1" && pwd -W)
  else
    (cd "$1" && pwd)
  fi
}
DIR_ABS="$(host_path "$DIR")"
NET_ARGS=()
if [[ -n "${KOKO_DOCKER_NETWORK:-}" ]]; then
  NET_ARGS=(--network "$KOKO_DOCKER_NETWORK")
fi

MSYS_NO_PATHCONV=1 docker run --rm "${NET_ARGS[@]}" \
  -e KOKO_RESTORE_URL="$DB_URL" \
  -v "$DIR_ABS:/backup:ro" \
  "$PG_IMAGE" \
  sh -c 'psql --dbname="$KOKO_RESTORE_URL" -v ON_ERROR_STOP=1 -q -c "drop schema if exists public cascade" -c "drop schema if exists app_private cascade" && pg_restore --dbname="$KOKO_RESTORE_URL" --no-owner --exit-on-error /backup/db.dump'

echo "Database restore completed into the target database. Connection string not printed."
