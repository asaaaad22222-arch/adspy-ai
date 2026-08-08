$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$checks = New-Object System.Collections.Generic.List[object]

function Add-Check($name, $ok, $detail) {
  $checks.Add([pscustomobject]@{
    name = $name
    ok = $ok
    detail = $detail
  }) | Out-Null
}

function Run-Step($name, $scriptBlock) {
  Write-Output ""
  Write-Output $name
  Write-Output ("-" * $name.Length)

  try {
    $global:LASTEXITCODE = 0
    $output = & $scriptBlock 2>&1
    $exitCode = $LASTEXITCODE
    $output | ForEach-Object { Write-Output $_ }
    if ($null -ne $exitCode -and $exitCode -ne 0) {
      throw "$name failed with exit code $exitCode"
    }
    Add-Check $name $true "passed"
  } catch {
    Write-Output $_
    Add-Check $name $false $_.Exception.Message
  }
}

Write-Output "AdSpy AI beta day"
Write-Output "================="
Write-Output ""
Write-Output "This command checks whether today's free beta can be opened safely."

Run-Step "Code syntax" {
  Push-Location $projectRoot
  try {
    node --check server.js
    node --check app.js
  } finally {
    Pop-Location
  }
}

Run-Step "Beta readiness" {
  & powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "beta-check.ps1")
}

$failed = @($checks | Where-Object { -not $_.ok })

Write-Output ""
Write-Output "Decision"
Write-Output "--------"

if ($failed.Count -eq 0) {
  Write-Output "GO: free beta can continue."
  Write-Output ""
  Write-Output "Next commands:"
  Write-Output "npm.cmd run open"
  Write-Output "powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email `"tester@example.com`" -Plan Starter -Days 30"
  Write-Output ""
  Write-Output "Optional after waiting 60 seconds to avoid admin rate-limit:"
  Write-Output "npm.cmd run beta:report"
  exit 0
}

Write-Output "NO-GO: fix these blocking steps first."
$failed | ForEach-Object {
  Write-Output "- $($_.name): $($_.detail)"
}
exit 1
