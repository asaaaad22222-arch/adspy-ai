param(
  [Parameter(Mandatory = $true)]
  [string]$Email,

  [ValidateSet("Starter", "Pro", "Business")]
  [string]$Plan = "Starter",

  [int]$Days = 30,

  [string]$PublicUrl,

  [switch]$Grant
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

$appUrl = if (-not [string]::IsNullOrWhiteSpace($PublicUrl)) {
  $PublicUrl.TrimEnd("/")
} elseif ($envValues.ContainsKey("APP_BASE_URL") -and -not [string]::IsNullOrWhiteSpace($envValues["APP_BASE_URL"])) {
  $envValues["APP_BASE_URL"].TrimEnd("/")
} else {
  "http://127.0.0.1:3001"
}
$appUrl = $appUrl -replace "/index\.html$", ""
$inviteUrl = "$appUrl/index.html?fresh=beta"
$isLocalInviteUrl = $inviteUrl -match "127\.0\.0\.1|localhost"

try {
  $users = Invoke-RestMethod `
    -Method Get `
    -Uri "http://127.0.0.1:3001/api/admin/users" `
    -Headers @{ "x-admin-key" = $envValues["ADMIN_API_KEY"] } `
    -TimeoutSec 12
} catch {
  throw "Backend/admin users endpoint is not reachable. Start the server with npm.cmd run server, then retry."
}

$matchedUser = @($users.users | Where-Object { $_.email -eq $Email })
$userStatus = if ($matchedUser.Count -eq 1) { "found" } else { "not_found" }
$userId = if ($matchedUser.Count -eq 1) { $matchedUser[0].id } else { "" }
$grantResult = $null

if ($Grant -and $userStatus -ne "found") {
  throw "Cannot grant beta access yet because $Email does not exist in Supabase. Ask the tester to create an account first."
}

if ($Grant) {
  $body = @{
    user_id = $userId
    plan = $Plan
    days = $Days
  } | ConvertTo-Json

  $grantResult = Invoke-RestMethod `
    -Method Post `
    -Uri "http://127.0.0.1:3001/api/admin/grant-subscription" `
    -Headers @{ "Content-Type" = "application/json"; "x-admin-key" = $envValues["ADMIN_API_KEY"] } `
    -Body $body `
    -TimeoutSec 12
}

Write-Output "AdSpy AI beta invite"
Write-Output "===================="
Write-Output ""

[pscustomobject]@{
  email = $Email
  user_status = $userStatus
  user_id = if ($userId) { $userId } else { "create_account_first" }
  plan = $Plan
  days = $Days
  access_granted = if ($grantResult) { $true } else { $false }
  app_url = $inviteUrl
  local_only_link = $isLocalInviteUrl
} | Format-List

if ($isLocalInviteUrl) {
  Write-Output "Link warning"
  Write-Output "------------"
  Write-Output "This invite URL is local-only. It works only on this computer."
  Write-Output "Do not email it to a remote tester. Use -PublicUrl `"https://your-public-domain.com`" when the app is hosted."
  Write-Output ""
}

Write-Output "Access command"
Write-Output "--------------"
if ($grantResult) {
  Write-Output "Access granted: $($grantResult.plan) $($grantResult.status) until $($grantResult.current_period_end)"
} elseif ($userStatus -eq "found") {
  Write-Output "powershell -ExecutionPolicy Bypass -File scripts/grant-plan.ps1 -Email `"$Email`" -Plan $Plan -Days $Days"
} else {
  Write-Output "Ask the tester to create an account first, then rerun:"
  Write-Output "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"$Email`" -Plan $Plan -Days $Days"
}

Write-Output ""
Write-Output "Message to send"
Write-Output "---------------"
Write-Output "Bonjour,"
Write-Output ""
Write-Output "Je t'invite a tester AdSpy AI en beta gratuite."
Write-Output ""
Write-Output "Lien: $inviteUrl"
if ($isLocalInviteUrl) {
  Write-Output "Note admin: ce lien local ne marche que sur l'ordinateur ou le serveur tourne."
}
Write-Output "Compte: $Email"
Write-Output "Plan beta: $Plan ($Days jours)"
Write-Output ""
Write-Output "A tester:"
Write-Output "1. Connexion ou creation du compte."
Write-Output "2. AI Ad Generator: generer 3 scripts avec des hooks differents."
Write-Output "3. Hook Finder: comparer plusieurs angles pour TikTok, Instagram, YouTube Shorts."
Write-Output "4. Product Finder: filtrer par niche, plateforme, marche, engagement et prix."
Write-Output "5. Saved Ads: sauvegarder au moins une annonce ou un script."
Write-Output "6. Beta Guide: envoyer un feedback avec une note et un commentaire."
Write-Output ""
Write-Output "Dis-moi surtout ce qui est confus, lent, inutile, ou assez bon pour payer."
Write-Output "Merci."
