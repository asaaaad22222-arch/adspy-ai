$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$exportDir = Join-Path $projectRoot "exports"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$reportPath = Join-Path $exportDir "beta-report-$timestamp.txt"

New-Item -ItemType Directory -Force -Path $exportDir | Out-Null

Write-Output "Creating beta report..."
& powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "beta-report.ps1") |
  Tee-Object -FilePath $reportPath

Write-Output ""
Write-Output "Exporting feedback..."
$feedbackExport = & powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "export-feedback.ps1")

Write-Output ""
Write-Output "Creating project backup..."
$backupPath = & powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "backup.ps1")

Write-Output ""
Write-Output "Beta snapshot complete"
Write-Output "======================"
Write-Output "Report: $reportPath"
Write-Output "Feedback export: $feedbackExport"
Write-Output "Backup: $backupPath"
