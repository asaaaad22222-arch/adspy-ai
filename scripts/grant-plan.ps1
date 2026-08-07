param(
  [Parameter(Mandatory = $true)]
  [string]$UserId,

  [ValidateSet("Starter", "Pro", "Business")]
  [string]$Plan = "Starter",

  [int]$Days = 30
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
