$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$exportDir = Join-Path $projectRoot "exports"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$csvPath = Join-Path $exportDir "beta-feedback-$timestamp.csv"
$adminKey = $null

Get-Content $envPath | ForEach-Object {
  if ($_ -match "^\s*ADMIN_API_KEY=(.*)$") {
    $adminKey = $matches[1].Trim()
  }
}

if ([string]::IsNullOrWhiteSpace($adminKey)) {
  throw "ADMIN_API_KEY is missing in .env"
}

New-Item -ItemType Directory -Force -Path $exportDir | Out-Null

$result = Invoke-RestMethod `
  -Method Get `
  -Uri "http://127.0.0.1:3001/api/admin/beta-feedback" `
  -Headers @{ "x-admin-key" = $adminKey }

$rows = @($result.feedback)
if ($rows.Count -eq 0) {
  Write-Output "No beta feedback to export."
  exit 0
}

$rows |
  Select-Object email, user_id, category, rating, message, created_at |
  Export-Csv -Path $csvPath -NoTypeInformation -Encoding UTF8

Write-Output $csvPath
