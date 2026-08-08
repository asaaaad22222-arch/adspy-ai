$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$exportDir = Join-Path $projectRoot "exports"
$backupDir = Join-Path $projectRoot "backups"

function Latest-File($path, $filter) {
  if (-not (Test-Path $path)) {
    return $null
  }

  Get-ChildItem -Path $path -Filter $filter |
    Sort-Object LastWriteTime -Descending |
    Select-Object -First 1
}

$latestReport = Latest-File $exportDir "beta-report-*.txt"
$latestFeedback = Latest-File $exportDir "beta-feedback-*.csv"
$latestBackup = Latest-File $backupDir "spytool-backup-*.zip"

Write-Output "AdSpy AI latest beta artifacts"
Write-Output "=============================="
Write-Output ""

if (-not $latestReport -and -not $latestFeedback -and -not $latestBackup) {
  Write-Output "No beta artifacts found."
  Write-Output ""
  Write-Output "Next command:"
  Write-Output "npm.cmd run beta:snapshot"
  exit 0
}

[pscustomobject]@{
  latest_report = if ($latestReport) { $latestReport.FullName } else { "missing" }
  latest_feedback_csv = if ($latestFeedback) { $latestFeedback.FullName } else { "missing" }
  latest_backup_zip = if ($latestBackup) { $latestBackup.FullName } else { "missing" }
} | Format-List

Write-Output "Next command:"
if ($latestReport) {
  Write-Output "Get-Content `"$($latestReport.FullName)`""
} else {
  Write-Output "npm.cmd run beta:snapshot"
}
