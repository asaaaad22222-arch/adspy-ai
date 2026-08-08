param(
  [Parameter(Mandatory = $true)]
  [string]$Email,

  [string]$Password,

  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$envValues = @{}

if (-not (Test-Path $envPath)) {
  throw ".env is missing."
}

Get-Content $envPath | ForEach-Object {
  if ($_ -match "^\s*([^#=]+)=(.*)$") {
    $envValues[$matches[1].Trim()] = $matches[2].Trim()
  }
}

if (-not $envValues.ContainsKey("SUPABASE_URL") -or [string]::IsNullOrWhiteSpace($envValues["SUPABASE_URL"])) {
  throw "SUPABASE_URL is missing in .env"
}

if (-not $envValues.ContainsKey("SUPABASE_SERVICE_ROLE_KEY") -or [string]::IsNullOrWhiteSpace($envValues["SUPABASE_SERVICE_ROLE_KEY"])) {
  throw "SUPABASE_SERVICE_ROLE_KEY is missing in .env"
}

$passwordGenerated = [string]::IsNullOrWhiteSpace($Password)
if ($passwordGenerated) {
  $bytes = New-Object byte[] 12
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $Password = "Beta-" + [Convert]::ToBase64String($bytes).Replace("+", "A").Replace("/", "b").TrimEnd("=")
}

$payload = @{
  email = $Email
  password = $Password
  email_confirm = $true
  user_metadata = @{
    source = "adspy_beta_admin"
  }
} | ConvertTo-Json -Depth 4

if ($DryRun) {
  Write-Output "AdSpy AI create tester dry run"
  Write-Output "============================="
  [pscustomobject]@{
    email = $Email
    password_generated = $passwordGenerated
    email_confirm = $true
    would_create = $true
  } | Format-List
  exit 0
}

$response = Invoke-RestMethod `
  -Method Post `
  -Uri "$($envValues["SUPABASE_URL"].TrimEnd("/"))/auth/v1/admin/users" `
  -Headers @{
    apikey = $envValues["SUPABASE_SERVICE_ROLE_KEY"]
    authorization = "Bearer $($envValues["SUPABASE_SERVICE_ROLE_KEY"])"
    "Content-Type" = "application/json"
  } `
  -Body $payload `
  -TimeoutSec 20

Write-Output "AdSpy AI tester created"
Write-Output "======================="
Write-Output ""
[pscustomobject]@{
  email = $response.email
  user_id = $response.id
  email_confirmed = [bool]$response.email_confirmed_at
  password_generated = $passwordGenerated
  temporary_password = $Password
  next_command = "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"$Email`" -Plan Starter -Days 30 -Grant"
} | Format-List
