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

try {
  $result = Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001/api/admin/beta-feedback" `
    -Headers @{ "x-admin-key" = $adminKey }
} catch {
  $message = $_.ErrorDetails.Message
  if ($message -like "*beta_feedback*") {
    Write-Error "beta_feedback table is missing. Run supabase/019_beta_feedback.sql in Supabase SQL Editor, then retry."
  }
  throw
}

if (-not $result.feedback -or $result.feedback.Count -eq 0) {
  Write-Output "No beta feedback yet."
  exit 0
}

Write-Output "Feedback summary"
$result.feedback |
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
$result.feedback | Select-Object email, category, rating, message, created_at
