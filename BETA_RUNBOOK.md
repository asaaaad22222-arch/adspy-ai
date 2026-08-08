# AdSpy AI - Beta Runbook

## Start The Day

Open PowerShell:

```powershell
cd C:\Users\HP\Documents\spytool
npm.cmd run doctor
npm.cmd run beta:day
```

Expected decision:

```text
GO: free beta can continue.
```

Quick KPI view:

```powershell
npm.cmd run beta:kpi
```

Beta target before paid launch:

```text
5 useful feedback submissions from real testers.
```

If the backend is stale:

```powershell
Ctrl + C
npm.cmd run server
```

Then rerun:

```powershell
npm.cmd run beta:day
```

## Invite A Tester

If the tester already created an account:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30 -Grant
```

Important: `http://127.0.0.1:3001` works only on the computer running the server. Do not email that local URL to remote testers. For external testers, host the app first and pass the public URL:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30 -Grant -PublicUrl "https://your-public-domain.com"
```

If the tester does not exist yet, send the invite message from:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30
```

After they create an account, rerun with `-Grant`.

If Register does not work, create the tester from PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/create-tester.ps1 -Email "tester@example.com"
```

Then run the `next_command` printed by the script.

## Check One Tester

```powershell
powershell -ExecutionPolicy Bypass -File scripts/tester-status.ps1 -Email "tester@example.com"
```

Look for:

```text
active_access: True
ai_remaining_today: 50
next_action: Tester is ready
```

## What Testers Should Do

1. Sign in.
2. Open Beta Guide.
3. Confirm plan and quota are visible.
4. Generate scripts with different hook types.
5. Use Hook Finder for TikTok, Instagram, and YouTube Shorts angles.
6. Filter Product Finder by niche, platform, market, price, and engagement.
7. Save at least one useful item.
8. Submit feedback from Beta Guide.

## End Of Day

Create a report, feedback CSV, and backup:

```powershell
npm.cmd run beta:snapshot
```

Find the latest files:

```powershell
npm.cmd run beta:latest
```

Read the latest report:

```powershell
npm.cmd run beta:read-report
```

## If Something Fails

Backend old or unknown:

```powershell
Ctrl + C
npm.cmd run server
```

Then:

```powershell
npm.cmd run doctor
npm.cmd run beta:check
```

Admin rate-limit:

```text
Wait 60 seconds, then retry the command.
```

No Supabase user found:

```text
Ask the tester to create an account first.
```

Payments not configured:

```text
OK for free beta. Not OK for paid production launch.
```
