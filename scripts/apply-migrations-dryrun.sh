#!/usr/bin/env bash
set -euo pipefail

if [ ! -f supabase-pooler.txt ]; then
  echo "Missing supabase-pooler.txt. Create it with the full pooler URL." >&2
  exit 1
fi

POOLER_URL="$(tr -d '\r' < supabase-pooler.txt | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"

if [ -z "$POOLER_URL" ]; then
  echo "supabase-pooler.txt is empty." >&2
  exit 1
fi

echo "=== Dry run: migrations to apply ==="
npx --silent supabase db push --remote="$POOLER_URL" --dry-run
echo "=== Dry run complete. No migrations applied. ==="
