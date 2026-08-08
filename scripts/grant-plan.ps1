param(
  [string]$UserId,

  [string]$Email,

  [ValidateSet("Starter", "Pro", "Business")]
  [string]$Plan = "Starter",

  [int]$Days = 30,

  [switch]$DryRun
)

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

if ([string]::IsNullOrWhiteSpace($UserId) -and [string]::IsNullOrWhiteSpace($Email)) {
  throw "Provide either -UserId or -Email"
}

if ([string]::IsNullOrWhiteSpace($UserId)) {
  $users = Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001/api/admin/users" `
    -Headers @{ "x-admin-key" = $adminKey }

  $matchedUser = @($users.users | Where-Object { $_.email -eq $Email })
  if ($matchedUser.Count -eq 0) {
    throw "No Supabase user found for email $Email"
  }
  if ($matchedUser.Count -gt 1) {
    throw "Multiple Supabase users found for email $Email"
  }
  $UserId = $matchedUser[0].id
}

if ($DryRun) {
  [pscustomobject]@{
    dry_run = $true
    action = "grant"
    email = $Email
    user_id = $UserId
    plan = $Plan
    days = $Days
  } | ConvertTo-Json
  return
}

$body = @{
  user_id = $UserId
  plan = $Plan
  days = $Days
} | ConvertTo-Json

Invoke-RestMethod `
  -Method Post `
  -Uri "http://127.0.0.1:3001/api/admin/grant-subscription" `
  -Headers @{ "Content-Type" = "application/json"; "x-admin-key" = $adminKey } `
  -Body $body
