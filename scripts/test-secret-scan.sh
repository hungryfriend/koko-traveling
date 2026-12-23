#!/usr/bin/env bash
# Verifies that gitleaks (with this repository's .gitleaks.toml) detects a
# synthetic, non-real token. The fake value is created in a temp folder only
# and is never written into the repository.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cp "$ROOT/.gitleaks.toml" "$TMP/.gitleaks.toml"
# Synthetic GitHub-token-shaped value for detection testing only (not a credential).
printf 'token = "ghp_%s"\n' "1a2B3c4D5e6F7g8H9i0J1k2L3m4N5o6P7q8R" > "$TMP/fake-leak.txt"

host_path() {
  if (cd "$1" 2>/dev/null && pwd -W >/dev/null 2>&1); then
    (cd "$1" && pwd -W)
  else
    (cd "$1" && pwd)
  fi
}

set +e
MSYS_NO_PATHCONV=1 docker run --rm -v "$(host_path "$TMP"):/repo" \
  ghcr.io/gitleaks/gitleaks:v8.30.1 dir /repo --config /repo/.gitleaks.toml --no-banner \
  >"$TMP/gitleaks.log" 2>&1
status=$?
set -e
if [[ "$status" -eq 0 ]]; then
  echo "FAIL: gitleaks did not detect the synthetic token" >&2
  exit 1
fi
echo "PASS: gitleaks detected the synthetic token (fake value only, never committed)."
