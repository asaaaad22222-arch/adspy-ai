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

function Invoke-AdminGet($path) {
  Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001$path" `
    -Headers @{ "x-admin-key" = $adminKey }
}

Write-Output "AdSpy AI beta report"
Write-Output "===================="
Write-Output ""

Write-Output "Health"
Write-Output "------"
$health = Invoke-RestMethod -Uri "http://127.0.0.1:3001/api/health"
[pscustomobject]@{
  ok = $health.ok
  ai = "$($health.ai.provider) / $($health.ai.ollama)"
  model = $health.ai.ollamaModel
  supabase = $health.supabase.serviceRoleKey
  admin = $health.admin
  ingestion = $health.ingestion
  payments = "paypal=$($health.payments.paypal), stripe=$($health.payments.stripe)"
} | Format-List

Write-Output "Beta summary"
Write-Output "------------"
$summary = Invoke-AdminGet "/api/admin/beta-summary"
[pscustomobject]@{
  active_beta_users = $summary.active_beta_users
  by_plan = ($summary.by_plan | ConvertTo-Json -Compress)
} | Format-List

Write-Output "Users"
Write-Output "-----"
$users = Invoke-AdminGet "/api/admin/users"
$users.users | Select-Object email, id, last_sign_in_at | Format-Table -AutoSize

Write-Output "Subscriptions"
Write-Output "-------------"
$subscriptions = Invoke-AdminGet "/api/admin/subscriptions"
$subscriptions.subscriptions |
  Select-Object email, provider, plan, status, current_period_end |
  Format-Table -AutoSize

Write-Output "Feedback"
Write-Output "--------"
try {
  $feedback = Invoke-AdminGet "/api/admin/beta-feedback"
  if (-not $feedback.feedback -or $feedback.feedback.Count -eq 0) {
    Write-Output "No beta feedback yet."
  } else {
    Write-Output "Feedback summary"
    $feedback.feedback |
      Group-Object category |
      ForEach-Object {
        $ratings = @($_.Group | ForEach-Object { [int]$_.rating })
        [pscustomobject]@{
          category = $_.Name
          count = $_.Count
          avg_rating = [math]::Round(($ratings | Measure-Object -Average).Average, 2)
        }
      } |
      Sort-Object count -Descending |
      Format-Table -AutoSize

    Write-Output "Feedback details"
    $feedback.feedback |
      Select-Object email, category, rating, message, created_at |
      Format-Table -AutoSize -Wrap
  }
} catch {
  Write-Output "Feedback unavailable. Run supabase/019_beta_feedback.sql, then retry."
}
