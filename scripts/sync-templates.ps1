# v2 mirrors skills only. Templates live in one canonical place: templates/.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  bun scripts/sync-skills.ts
} finally {
  Pop-Location
}
