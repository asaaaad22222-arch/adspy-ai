$ErrorActionPreference = "Stop"

$projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Set-Location $projectRoot

Write-Output "Starting AdSpy AI on http://127.0.0.1:3001/index.html"
Write-Output "Keep this PowerShell window open while testing."

Start-Job -ScriptBlock {
  Start-Sleep -Seconds 2
  Start-Process "http://127.0.0.1:3001/index.html?fresh=local"
} | Out-Null

node server.js
