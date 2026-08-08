$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$issues = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]
$envValues = @{}
$expectedServerVersion = "2026-08-08.2"

function Add-Issue($message) {
  $issues.Add($message) | Out-Null
}

function Add-Warning($message) {
  $warnings.Add($message) | Out-Null
}

function Has-EnvValue($name) {
  return $envValues.ContainsKey($name) -and -not [string]::IsNullOrWhiteSpace($envValues[$name])
}

function Read-EnvFile {
  if (-not (Test-Path $envPath)) {
    Add-Issue ".env is missing."
    return
  }

  Get-Content $envPath | ForEach-Object {
    if ($_ -match "^\s*([^#=]+)=(.*)$") {
      $envValues[$matches[1].Trim()] = $matches[2].Trim()
    }
  }
}

function Invoke-AdminGet($path) {
  Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001$path" `
    -Headers @{ "x-admin-key" = $envValues["ADMIN_API_KEY"] } `
    -TimeoutSec 12
}

Read-EnvFile

$requiredLocalKeys = @(
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "INGESTION_API_KEY",
  "ADMIN_API_KEY",
  "AI_PROVIDER",
  "APP_BASE_URL",
  "FRONTEND_ORIGINS"
)

foreach ($key in $requiredLocalKeys) {
  if (-not (Has-EnvValue $key)) {
    Add-Issue "$key is missing in .env."
  }
}

$health = $null
$users = $null
$summary = $null
$feedback = $null
$subscriptions = $null

try {
  $health = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/health" -TimeoutSec 8
} catch {
  Add-Issue "Backend is not reachable on http://127.0.0.1:3001. Start it with npm.cmd run server."
}

if ($health) {
  if (-not $health.ok) {
    Add-Issue "Health endpoint returned ok=false."
  }

  $serverVersion = if ($health.version) { $health.version } else { "old/unknown" }
  if ($serverVersion -ne $expectedServerVersion) {
    Add-Issue "Backend version is $serverVersion. Expected $expectedServerVersion. Restart with Ctrl+C then npm.cmd run server."
  }

  if ($health.supabase.url -ne "configured" -or $health.supabase.anonKey -ne "configured" -or $health.supabase.serviceRoleKey -ne "configured") {
    Add-Issue "Supabase is not fully configured."
  }

  if ($health.admin -ne "configured") {
    Add-Issue "Admin API is not configured."
  }

  if ($health.ingestion -ne "configured") {
    Add-Issue "Ingestion API key is not configured."
  }

  if ($health.ai.provider -eq "ollama" -and $health.ai.ollama -ne "ready") {
    Add-Issue "Ollama is selected but not ready. Start Ollama and install the configured model."
  }

  if ($health.ai.provider -ne "ollama" -and $health.ai.openai -ne "configured") {
    Add-Issue "AI provider is not ready."
  }

  if ($health.payments.paypal -eq "not_configured" -and $health.payments.stripe -eq "not_configured") {
    Add-Warning "Payments are not configured. OK for free beta, not for paid launch."
  }

  if ($health.demoAi -eq "enabled") {
    Add-Warning "Demo AI is enabled. OK for local/beta tests, disable it for production."
  }
}

if (Has-EnvValue "ADMIN_API_KEY" -and $health) {
  try {
    $users = Invoke-AdminGet "/api/admin/users"
  } catch {
    Add-Issue "Admin users endpoint failed. Check SUPABASE_SERVICE_ROLE_KEY and backend restart."
  }

  try {
    $summary = Invoke-AdminGet "/api/admin/beta-summary"
  } catch {
    Add-Issue "Beta summary failed. Run supabase/015_subscriptions.sql and supabase/018_manual_beta_subscriptions.sql."
  }

  try {
    $subscriptions = Invoke-AdminGet "/api/admin/subscriptions"
  } catch {
    Add-Warning "Subscriptions listing failed. Recheck subscription tables before inviting beta users."
  }

  try {
    $feedback = Invoke-AdminGet "/api/admin/beta-feedback"
  } catch {
    Add-Warning "Beta feedback listing failed. Run supabase/019_beta_feedback.sql if not already done."
  }
}

Write-Output "AdSpy AI beta readiness check"
Write-Output "============================="
Write-Output ""

Write-Output "Core"
Write-Output "----"
[pscustomobject]@{
  backend = if ($health) { "ready" } else { "not_reachable" }
  version = if ($health -and $health.version) { $health.version } elseif ($health) { "old/unknown" } else { "unknown" }
  supabase = if ($health) { "$($health.supabase.url) / service=$($health.supabase.serviceRoleKey)" } else { "unknown" }
  ai = if ($health) { "$($health.ai.provider) / ollama=$($health.ai.ollama) / model=$($health.ai.ollamaModel)" } else { "unknown" }
  admin = if ($health) { $health.admin } else { "unknown" }
  ingestion = if ($health) { $health.ingestion } else { "unknown" }
  payments = if ($health) { "paypal=$($health.payments.paypal), stripe=$($health.payments.stripe)" } else { "unknown" }
} | Format-List

Write-Output "Beta data"
Write-Output "---------"
[pscustomobject]@{
  users = if ($users) { @($users.users).Count } else { "unknown" }
  active_beta_users = if ($summary) { $summary.active_beta_users } else { "unknown" }
  subscriptions = if ($subscriptions) { @($subscriptions.subscriptions).Count } else { "unknown" }
  feedback = if ($feedback) { @($feedback.feedback).Count } else { "unknown" }
} | Format-List

if ($issues.Count -eq 0) {
  Write-Output "Blocking issues: none"
} else {
  Write-Output "Blocking issues:"
  foreach ($issue in $issues) {
    Write-Output "- $issue"
  }
}

if ($warnings.Count -gt 0) {
  Write-Output ""
  Write-Output "Warnings:"
  foreach ($warning in $warnings) {
    Write-Output "- $warning"
  }
}

Write-Output ""
Write-Output "Next command:"
if ($issues.Count -eq 0) {
  Write-Output "Open http://127.0.0.1:3001/index.html?fresh=beta-check"
} else {
  Write-Output "Fix the blocking issues above, then run npm.cmd run beta:check again."
}

if ($issues.Count -gt 0) {
  exit 1
}
