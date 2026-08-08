param(
  [Parameter(Mandatory = $true)]
  [string]$Email
)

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

$encodedEmail = [uri]::EscapeDataString($Email)
$result = Invoke-RestMethod `
  -Method Get `
  -Uri "http://127.0.0.1:3001/api/admin/tester-status?email=$encodedEmail" `
  -Headers @{ "x-admin-key" = $adminKey } `
  -TimeoutSec 12

Write-Output "AdSpy AI tester status"
Write-Output "======================"
Write-Output ""

if ($result.user_status -eq "not_found") {
  [pscustomobject]@{
    email = $result.email
    user_status = $result.user_status
    next_action = $result.next_action
  } | Format-List
  exit 0
}

[pscustomobject]@{
  email = $result.email
  user_status = $result.user_status
  user_id = $result.user_id
  last_sign_in_at = $result.last_sign_in_at
  plan = $result.subscription.plan
  provider = $result.subscription.provider
  subscription_status = $result.subscription.status
  active_access = $result.subscription.active_access
  current_period_end = $result.subscription.current_period_end
  ai_used_today = $result.ai_usage_today.used
  ai_remaining_today = $result.ai_usage_today.remaining
  ai_limit_today = $result.ai_usage_today.limit
  feedback_count_recent = $result.feedback_count_recent
  next_action = $result.next_action
} | Format-List

if ($result.latest_feedback) {
  Write-Output "Latest feedback"
  Write-Output "---------------"
  [pscustomobject]@{
    category = $result.latest_feedback.category
    rating = $result.latest_feedback.rating
    message = $result.latest_feedback.message
    created_at = $result.latest_feedback.created_at
  } | Format-List
}
