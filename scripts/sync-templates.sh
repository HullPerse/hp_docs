#!/usr/bin/env bash
# v2 mirrors skills only. Templates live in one canonical place: templates/.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
bun scripts/sync-skills.ts
