#!/usr/bin/env bash
set -euo pipefail
if [ -f github-token.txt ]; then
  echo "Reading token from github-token.txt"
  TOKEN="$(tr -d '\r' < github-token.txt | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
else
  echo "Paste the fine-grained token (input is hidden), then press Enter:"
  read -s TOKEN
  echo
  TOKEN="$(printf '%s' "$TOKEN" | tr -d '\r' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
fi
if [ -z "$TOKEN" ]; then
  echo "No token found. Aborting."
  exit 1
fi
export GITHUB_DISPATCH_TOKEN="$TOKEN"
echo "Testing dispatch..."
node scripts/test-dispatch.mjs
echo "Storing as Worker secret..."
printf '%s' "$TOKEN" | npx wrangler versions secret put GITHUB_DISPATCH_TOKEN
unset TOKEN
export GITHUB_DISPATCH_TOKEN=""
echo "Done. Token cleared from this shell."
