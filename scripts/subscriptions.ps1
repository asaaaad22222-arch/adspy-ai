$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$adminKey = $null

Get-Content $envPath | ForEach-Object {
  if ($_ -match "^\s*ADMIN_API_KEY=(.*)$") {
    $adminKey = $matches[1].Trim()
  }
}

if ([string]::IsNullOrWhiteSpace($adminKey)) {
  throw "ADMIN_API_KEY is missing in .env"
}

$result = Invoke-RestMethod `
  -Method Get `
  -Uri "http://127.0.0.1:3001/api/admin/subscriptions" `
  -Headers @{ "x-admin-key" = $adminKey }

$result.subscriptions | Select-Object email, user_id, provider, plan, status, current_period_end, updated_at
