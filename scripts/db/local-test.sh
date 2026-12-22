#!/usr/bin/env bash
# Local Supabase Postgres test runner for migrations and pgTAP RLS/grant tests.
#
# Runs against the official Supabase Postgres 17 image in Docker when the full
# `supabase start` stack is unavailable. It resets schema public/app_private/
# storage in this throwaway container, applies the bootstrap stub, applies every
# migration in order, then runs supabase/tests/*.sql.
#
# Never point this script at a hosted Supabase project: it drops schemas.
set -euo pipefail

CONTAINER="${KOKO_DB_CONTAINER:-koko-pg-test}"
IMAGE="${KOKO_POSTGRES_IMAGE:-public.ecr.aws/supabase/postgres:17.12.0.009}"
PORT="${KOKO_DB_PORT:-55432}"
DB_NAME="${KOKO_DB_NAME:-postgres}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

psql_exec() {
  docker exec -i "$CONTAINER" psql -X -q -At -v ON_ERROR_STOP=1 -U postgres -d "$DB_NAME" "$@"
}

psql_admin() {
  docker exec -i "$CONTAINER" psql -X -q -At -v ON_ERROR_STOP=1 -U supabase_admin -d "$DB_NAME" "$@"
}

ensure_container() {
  local state
  state="$(docker inspect -f '{{.State.Running}}' "$CONTAINER" 2>/dev/null || echo missing)"
  if [[ "$state" != "true" ]]; then
    docker rm -f "$CONTAINER" >/dev/null 2>&1 || true
    docker run -d --name "$CONTAINER" \
      -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_HOST_AUTH_METHOD=trust \
      -p "${PORT}:5432" \
      "$IMAGE" >/dev/null
  fi
  for _ in $(seq 1 60); do
    if docker exec "$CONTAINER" pg_isready -U postgres -d "$DB_NAME" >/dev/null 2>&1 \
      && [[ "$(docker inspect -f '{{.State.Health.Status}}' "$CONTAINER" 2>/dev/null || true)" == "healthy" ]]; then
      return 0
    fi
    sleep 2
  done
  echo "error: database container $CONTAINER did not become healthy" >&2
  exit 1
}

echo "== Local Postgres test database: $CONTAINER ($IMAGE)"
ensure_container

echo "== Reset local test schemas"
psql_admin <<'SQL'
drop schema if exists public cascade;
create schema public authorization postgres;
drop schema if exists app_private cascade;
drop schema if exists supabase_migrations cascade;
SQL

echo "== Apply local test bootstrap (auth.jwt stub + Storage tables)"
psql_admin < "$ROOT/scripts/db/local-test-bootstrap.sql"

echo "== Apply migrations"
for file in "$ROOT"/supabase/migrations/*.sql; do
  echo "   $(basename "$file")"
  psql_exec < "$file"
done

echo "== Run pgTAP tests"
failures=0
for file in "$ROOT"/supabase/tests/*.sql; do
  name="$(basename "$file")"
  output="$(psql_exec -f - < "$file" 2>&1 || true)"
  passed="$(printf '%s\n' "$output" | grep -c '^ok ' || true)"
  failed="$(printf '%s\n' "$output" | grep -c '^not ok ' || true)"
  plan_mismatch="$(printf '%s\n' "$output" | grep -c '^# Looks like' || true)"
  error="$(printf '%s\n' "$output" | grep -c '^ERROR:' || true)"
  if [[ "$failed" -gt 0 || "$plan_mismatch" -gt 0 || "$error" -gt 0 || "$passed" -eq 0 ]]; then
    echo "FAIL $name (ok=$passed not_ok=$failed plan_mismatch=$plan_mismatch errors=$error)"
    printf '%s\n' "$output" | sed 's/^/    /'
    failures=$((failures + 1))
  else
    echo "PASS $name ($passed assertions)"
  fi
done

if [[ "$failures" -gt 0 ]]; then
  echo "Database tests FAILED: $failures file(s)" >&2
  exit 1
fi
echo "Database tests passed."
