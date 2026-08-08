$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$exportDir = Join-Path $projectRoot "exports"

if (-not (Test-Path $exportDir)) {
  Write-Output "No exports folder found."
  Write-Output ""
  Write-Output "Next command:"
  Write-Output "npm.cmd run beta:snapshot"
  exit 0
}

$latestReport = Get-ChildItem -Path $exportDir -Filter "beta-report-*.txt" |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if (-not $latestReport) {
  Write-Output "No beta report found."
  Write-Output ""
  Write-Output "Next command:"
  Write-Output "npm.cmd run beta:snapshot"
  exit 0
}

Write-Output "Latest beta report"
Write-Output "=================="
Write-Output $latestReport.FullName
Write-Output ""
Get-Content $latestReport.FullName
