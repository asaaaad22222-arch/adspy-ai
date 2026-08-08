$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$issues = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]
$envValues = @{}
$expectedServerVersion = "2026-08-08.1"

function Add-Issue($message) {
  $issues.Add($message) | Out-Null
}

function Add-Warning($message) {
  $warnings.Add($message) | Out-Null
}

function Has-Command($name) {
  return [bool](Get-Command $name -ErrorAction SilentlyContinue)
}

function Has-EnvValue($name) {
  return $envValues.ContainsKey($name) -and -not [string]::IsNullOrWhiteSpace($envValues[$name])
}

if (-not (Has-Command "node")) {
  Add-Issue "Node.js is not available in PATH."
}

if (-not (Has-Command "npm.cmd")) {
  Add-Issue "npm.cmd is not available in PATH."
}

if (-not (Test-Path $envPath)) {
  Add-Issue ".env is missing."
} else {
  Get-Content $envPath | ForEach-Object {
    if ($_ -match "^\s*([^#=]+)=(.*)$") {
      $envValues[$matches[1].Trim()] = $matches[2].Trim()
    }
  }
}

$requiredLocalKeys = @(
  "AI_PROVIDER",
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "INGESTION_API_KEY",
  "APP_BASE_URL",
  "FRONTEND_ORIGINS"
)

foreach ($key in $requiredLocalKeys) {
  if (-not (Has-EnvValue $key)) {
    Add-Issue "$key is missing in .env."
  }
}

if (-not (Has-EnvValue "ADMIN_API_KEY")) {
  Add-Warning "ADMIN_API_KEY is missing. Manual beta plan grants will be disabled."
}

if ((Has-EnvValue "AI_PROVIDER") -and $envValues["AI_PROVIDER"].ToLowerInvariant() -eq "ollama") {
  try {
    $ollamaUrl = if (Has-EnvValue "OLLAMA_URL") { $envValues["OLLAMA_URL"] } else { "http://localhost:11434" }
    $ollamaModel = if (Has-EnvValue "OLLAMA_MODEL") { $envValues["OLLAMA_MODEL"] } else { "llama3.2:1b" }
    $tags = Invoke-RestMethod -Uri "$ollamaUrl/api/tags" -TimeoutSec 4
    $models = @($tags.models | ForEach-Object { $_.name; $_.model })
    if ($models -notcontains $ollamaModel) {
      Add-Issue "Ollama is running, but model $ollamaModel is not installed."
    }
  } catch {
    Add-Issue "Ollama is not reachable on localhost:11434."
  }
}

$portListening = $false
$health = $null
try {
  $connections = netstat -ano | Select-String ":3001"
  $portListening = [bool]($connections | Select-String "LISTENING")
} catch {
  Add-Warning "Could not inspect port 3001."
}

if ($portListening) {
  try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/health" -TimeoutSec 6
    $serverVersion = if ($health.version) { $health.version } else { "old/unknown" }
    if ($serverVersion -ne $expectedServerVersion) {
      Add-Warning "Backend version is $serverVersion. Expected $expectedServerVersion. Restart with Ctrl+C then npm.cmd run server."
    }
  } catch {
    Add-Warning "Port 3001 is listening, but /api/health is not reachable."
  }
}

Write-Output "AdSpy AI local doctor"
Write-Output "====================="

if ($portListening) {
  Write-Output "Port 3001: already running"
  if ($health) {
    $serverVersion = if ($health.version) { $health.version } else { "old/unknown" }
    Write-Output "Backend version: $serverVersion"
  }
} else {
  Write-Output "Port 3001: not running"
}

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
  if ($portListening) {
    Write-Output "Open http://127.0.0.1:3001/index.html?fresh=doctor"
  } else {
    Write-Output "npm.cmd run server"
  }
} else {
  Write-Output "Fix the blocking issues above, then run npm.cmd run doctor again."
}

if ($issues.Count -gt 0) {
  exit 1
}
