$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$exportDir = Join-Path $projectRoot "exports"

if (-not (Test-Path $exportDir)) {
  throw "No exports folder found. Run npm.cmd run export:feedback first."
}

$latest = Get-ChildItem -Path $exportDir -Filter "beta-feedback-*.csv" |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if (-not $latest) {
  throw "No beta feedback export found. Run npm.cmd run export:feedback first."
}

Start-Process $latest.FullName
Write-Output $latest.FullName
