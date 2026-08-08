param(
  [string]$EnvFile = ".env"
)

$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot $EnvFile
$issues = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]
$envValues = @{}

function Add-Issue($message) {
  $issues.Add($message) | Out-Null
}

function Add-Warning($message) {
  $warnings.Add($message) | Out-Null
}

function Has-Value($name) {
  return $envValues.ContainsKey($name) -and -not [string]::IsNullOrWhiteSpace($envValues[$name])
}

function Is-Placeholder($name) {
  if (-not (Has-Value $name)) { return $false }
  $value = $envValues[$name]
  return $value -match "your-|PASTE_|change-this|placeholder|example"
}

if (-not (Test-Path $envPath)) {
  Add-Issue "$EnvFile is missing."
} else {
  Get-Content $envPath | ForEach-Object {
    if ($_ -match "^\s*([^#=]+)=(.*)$") {
      $envValues[$matches[1].Trim()] = $matches[2].Trim()
    }
  }
}

$requiredServerKeys = @(
  "NODE_ENV",
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "INGESTION_API_KEY",
  "ALLOW_DEMO_AI",
  "APP_BASE_URL",
  "FRONTEND_ORIGINS"
)

foreach ($key in $requiredServerKeys) {
  if (-not (Has-Value $key)) {
    Add-Issue "$key is missing."
  } elseif (Is-Placeholder $key) {
    Add-Issue "$key still looks like a placeholder."
  }
}

if ((Has-Value "NODE_ENV") -and $envValues["NODE_ENV"].ToLowerInvariant() -ne "production") {
  Add-Issue "NODE_ENV must be production."
}

if ((Has-Value "ALLOW_DEMO_AI") -and $envValues["ALLOW_DEMO_AI"].ToLowerInvariant() -ne "false") {
  Add-Issue "ALLOW_DEMO_AI must be false in production."
}

if ((Has-Value "APP_BASE_URL") -and $envValues["APP_BASE_URL"] -match "127\.0\.0\.1|localhost") {
  Add-Issue "APP_BASE_URL is still local. Use the production HTTPS domain."
}

if ((Has-Value "APP_BASE_URL") -and $envValues["APP_BASE_URL"] -notmatch "^https://") {
  Add-Issue "APP_BASE_URL must use HTTPS in production."
}

if ((Has-Value "FRONTEND_ORIGINS") -and $envValues["FRONTEND_ORIGINS"] -match "127\.0\.0\.1|localhost") {
  Add-Issue "FRONTEND_ORIGINS still allows local origins. Restrict it to the production domain."
}

if ((Has-Value "AI_PROVIDER") -and $envValues["AI_PROVIDER"].ToLowerInvariant() -eq "ollama") {
  Add-Warning "AI_PROVIDER=ollama is OK only if Ollama is deliberately hosted for production."
}

if (-not (Has-Value "OPENAI_API_KEY") -and (-not (Has-Value "AI_PROVIDER") -or $envValues["AI_PROVIDER"].ToLowerInvariant() -ne "ollama")) {
  Add-Issue "No production AI provider configured. Add OPENAI_API_KEY or host Ollama deliberately."
}

$paypalReady = (Has-Value "PAYPAL_CLIENT_ID") -and (Has-Value "PAYPAL_CLIENT_SECRET") -and -not (Is-Placeholder "PAYPAL_CLIENT_ID") -and -not (Is-Placeholder "PAYPAL_CLIENT_SECRET")
$stripeReady = (Has-Value "STRIPE_SECRET_KEY") -and (Has-Value "STRIPE_WEBHOOK_SECRET") -and -not (Is-Placeholder "STRIPE_SECRET_KEY") -and -not (Is-Placeholder "STRIPE_WEBHOOK_SECRET")

if (-not $paypalReady -and -not $stripeReady) {
  Add-Warning "No payment provider is configured. This is OK for demo, not for paid launch."
}

if (-not (Has-Value "ADMIN_API_KEY")) {
  Add-Warning "ADMIN_API_KEY is missing. Manual beta plan grants will be disabled."
}

Write-Output "Production readiness check"
Write-Output "=========================="
Write-Output "Env file: $EnvFile"
Write-Output ""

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

if ($issues.Count -gt 0) {
  exit 1
}
