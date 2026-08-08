$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$envPath = Join-Path $projectRoot ".env"
$adminKey = $null

if (-not (Test-Path $envPath)) {
  throw ".env is missing."
}

Get-Content $envPath | ForEach-Object {
  if ($_ -match "^\s*ADMIN_API_KEY=(.*)$") {
    $adminKey = $matches[1].Trim()
  }
}

if ([string]::IsNullOrWhiteSpace($adminKey)) {
  throw "ADMIN_API_KEY is missing in .env"
}

function Invoke-AdminGet($path) {
  Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001$path" `
    -Headers @{ "x-admin-key" = $adminKey } `
    -TimeoutSec 12
}

$health = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/health" -TimeoutSec 8
$summary = Invoke-AdminGet "/api/admin/beta-summary"
$users = Invoke-AdminGet "/api/admin/users"
$feedback = Invoke-AdminGet "/api/admin/beta-feedback"
$feedbackRows = @($feedback.feedback)
$ratings = @($feedbackRows | ForEach-Object { [int]$_.rating })
$latestFeedback = $feedbackRows | Sort-Object created_at -Descending | Select-Object -First 1
$feedbackGoal = 5
$feedbackRemaining = [math]::Max($feedbackGoal - $feedbackRows.Count, 0)
$goalStatus = if ($feedbackRemaining -eq 0) { "reached" } else { "$feedbackRemaining remaining" }
$nextCommand = if ($feedbackRemaining -eq 0) {
  "npm.cmd run beta:read-report"
} else {
  "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"tester@example.com`" -Plan Starter -Days 30 -Grant"
}

Write-Output "AdSpy AI beta KPI"
Write-Output "================="
Write-Output ""

[pscustomobject]@{
  backend = if ($health.ok) { "ready" } else { "not_ready" }
  version = $health.version
  ai = "$($health.ai.provider) / $($health.ai.ollama)"
  users = @($users.users).Count
  active_beta_users = $summary.active_beta_users
  plans = ($summary.by_plan | ConvertTo-Json -Compress)
  feedback_count = $feedbackRows.Count
  feedback_goal = $feedbackGoal
  feedback_goal_status = $goalStatus
  avg_feedback_rating = if ($ratings.Count -gt 0) { [math]::Round(($ratings | Measure-Object -Average).Average, 2) } else { "none" }
  latest_feedback = if ($latestFeedback) { "$($latestFeedback.category) / $($latestFeedback.rating) / $($latestFeedback.email)" } else { "none" }
} | Format-List

Write-Output "Next command:"
Write-Output $nextCommand
