#!/usr/bin/env bash
# Logical PostgreSQL backup of Koko Traveling schemas (public + app_private).
#
# Usage:
#   SUPABASE_DB_URL='postgresql://...' bash scripts/backup-db.sh [output-dir]
#
# The connection string is passed to the pinned Postgres container through the
# environment only and is never printed. The dump is a pg_dump custom-format
# file containing schema, data and grants; restore with scripts/restore-db.sh.
#
# Notes:
# - Auth users and Storage object bytes are NOT in a Postgres dump. Recreate the
#   owner Auth user + TOTP separately and run scripts/backup-storage.mjs.
# - On hosted Supabase use the direct database connection string from the
#   dashboard "Connect" panel; keep it in an environment variable only.
# - Optional: KOKO_DOCKER_NETWORK=<network> when the database host is another
#   container on a user-defined Docker network (local tests).
set -euo pipefail

DB_URL="${KOKO_BACKUP_DB_URL:-${SUPABASE_DB_URL:-}}"
if [[ -z "$DB_URL" ]]; then
  echo "error: set SUPABASE_DB_URL (or KOKO_BACKUP_DB_URL) to the Postgres connection string" >&2
  exit 2
fi

OUT_DIR="${1:-backups/db-$(date -u +%Y%m%dT%H%M%SZ)}"
PG_IMAGE="${KOKO_PG_IMAGE:-postgres:17-alpine}"
mkdir -p "$OUT_DIR"
umask 077

host_path() {
  if (cd "$1" 2>/dev/null && pwd -W >/dev/null 2>&1); then
    (cd "$1" && pwd -W)
  else
    (cd "$1" && pwd)
  fi
}

OUT_ABS="$(host_path "$OUT_DIR")"
NET_ARGS=()
if [[ -n "${KOKO_DOCKER_NETWORK:-}" ]]; then
  NET_ARGS=(--network "$KOKO_DOCKER_NETWORK")
fi

MSYS_NO_PATHCONV=1 docker run --rm "${NET_ARGS[@]}" \
  -e KOKO_DUMP_URL="$DB_URL" \
  -v "$OUT_ABS:/backup" \
  "$PG_IMAGE" \
  sh -c 'pg_dump --dbname="$KOKO_DUMP_URL" --format=custom --no-owner --schema=public --schema=app_private --file=/backup/db.dump'

(
  cd "$OUT_DIR"
  sha256sum db.dump > SHA256SUMS
)

BYTES="$(wc -c < "$OUT_DIR/db.dump" | tr -d ' ')"
echo "Database backup written to $OUT_DIR/db.dump ($BYTES bytes). Connection string not printed."
