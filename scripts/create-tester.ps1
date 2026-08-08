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

if (-not $envValues.ContainsKey("ADMIN_API_KEY") -or [string]::IsNullOrWhiteSpace($envValues["ADMIN_API_KEY"])) {
  throw "ADMIN_API_KEY is missing in .env"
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

try {
  $response = Invoke-RestMethod `
    -Method Post `
    -Uri "http://127.0.0.1:3001/api/admin/create-tester" `
    -Headers @{
      "x-admin-key" = $envValues["ADMIN_API_KEY"]
      "Content-Type" = "application/json"
    } `
    -Body $payload `
    -TimeoutSec 20
} catch {
  $message = $_.ErrorDetails.Message
  if ($message) {
    try {
      $errorBody = $message | ConvertFrom-Json
      if ($errorBody.error -eq "Tester already exists") {
        Write-Output "AdSpy AI tester already exists"
        Write-Output "=============================="
        Write-Output ""
        [pscustomobject]@{
          email = $errorBody.email
          user_id = $errorBody.user_id
          next_command = "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"$Email`" -Plan Starter -Days 30 -Grant"
        } | Format-List
        exit 0
      }
    } catch {
      if ($message -like "*Cannot POST /api/admin/create-tester*" -or $message -like "*Cannot*create-tester*") {
        throw "Backend is not updated. Restart the server with Ctrl+C then npm.cmd run server, and confirm npm.cmd run doctor shows 2026-08-08.2."
      }
      throw "Create tester failed with non-JSON response: $message"
    }
  }
  throw
}

Write-Output "AdSpy AI tester created"
Write-Output "======================="
Write-Output ""
[pscustomobject]@{
  email = $response.email
  user_id = $response.user_id
  email_confirmed = [bool]$response.email_confirmed
  password_generated = $passwordGenerated
  temporary_password = $Password
  next_command = "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"$Email`" -Plan Starter -Days 30 -Grant"
} | Format-List
