#!/usr/bin/env bash
# Fails if backup copies or Python build artefacts are tracked by git.
# Why: `*.prev` backups, `.pyc` and `*.egg-info/` were once committed by accident.
# Fix: delete the file (git history is the backup) — do not commit it, and do not
# teach package scripts to skip it. The patterns are also in .gitignore.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
bad=$(git ls-files | grep -E '\.(prev|bak|orig|pyc)$|(^|/)__pycache__/|\.egg-info/' || true)
if [ -n "$bad" ]; then
  echo "ERROR: junk files are tracked by git. Delete them (git rm) — history is your backup:" >&2
  echo "$bad" >&2
  exit 1
fi
echo "ok: no tracked junk files"
