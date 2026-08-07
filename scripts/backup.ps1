$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$backupDir = Join-Path $projectRoot "backups"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$zipPath = Join-Path $backupDir "spytool-backup-$timestamp.zip"

New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$excludedNames = @(
  ".env",
  ".git",
  ".agents",
  "node_modules",
  "backups"
)

$items = Get-ChildItem -Force -Path $projectRoot | Where-Object {
  $_.Name -notin $excludedNames -and $_.Name -notlike "*.log"
}

Compress-Archive -Path $items.FullName -DestinationPath $zipPath -Force

Write-Output $zipPath
