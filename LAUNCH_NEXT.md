# AdSpy AI - Next Launch Steps

For the daily beta workflow, use `BETA_RUNBOOK.md`.

## Local Run

```powershell
cd C:\Users\HP\Documents\spytool
npm.cmd run doctor
npm.cmd run open
```

Open:

```text
http://127.0.0.1:3001/index.html
```

Alternative manual launch:

```powershell
npm.cmd run server
```

Keep the PowerShell window open while testing.

## Local Checks

```powershell
npm.cmd test
npm.cmd run health
npm.cmd run beta:check
npm.cmd run prod:check
npm.cmd run doctor
```

## Local Backup

```powershell
npm.cmd run backup
```

The backup is saved in:

```text
C:\Users\HP\Documents\spytool\backups
```

It excludes `.env`, `.git`, `.agents`, `node_modules`, previous backups, and logs.

Expected health:

- `ai.provider`: `ollama`
- `ai.ollama`: `ready`
- `aiDailyQuotas.Demo`: `30`
- `supabase.serviceRoleKey`: `configured`
- `ingestion`: `configured`
- `payments.paypal`: `not_configured`
- `demoAi`: `enabled`

## What To Test Now

1. Continue demo.
2. Generate scripts with different hook types.
3. Generate Hook Finder variations.
4. Filter Ad Search by niche, platform, and market.
5. Filter Product Finder by niche, platform, market, engagement, and price.
6. Save ads/scripts/hooks with a real Supabase user.
7. Confirm Plans page shows payment disabled, not broken checkout.

## Manual Beta Access

Run these SQL files in Supabase before using manual beta access:

```text
supabase/015_subscriptions.sql
supabase/018_manual_beta_subscriptions.sql
supabase/019_beta_feedback.sql
```

Add `ADMIN_API_KEY` to `.env`, restart the server, then grant a plan:

List Supabase users:

```powershell
npm.cmd run admin:users
```

Grant manual beta access:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/grant-plan.ps1 -Email "tester@example.com" -Plan Starter -Days 30
```

Use `Starter`, `Pro`, or `Business`.

Revoke manual beta access:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/revoke-plan.ps1 -Email "tester@example.com"
```

Preview grant/revoke without changing data:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/grant-plan.ps1 -Email "tester@example.com" -Plan Starter -DryRun
powershell -ExecutionPolicy Bypass -File scripts/revoke-plan.ps1 -Email "tester@example.com" -DryRun
```

View active manual beta users:

```powershell
npm.cmd run beta:summary
```

Quick beta KPI:

```powershell
npm.cmd run beta:kpi
```

View all subscriptions with user emails:

```powershell
npm.cmd run admin:subscriptions
```

Check one tester by email:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/tester-status.ps1 -Email "tester@example.com"
```

Create a tester if Register is blocked:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/create-tester.ps1 -Email "tester@example.com"
```

View beta feedback:

```powershell
npm.cmd run admin:feedback
```

Export beta feedback as CSV:

```powershell
npm.cmd run export:feedback
```

Open latest feedback CSV:

```powershell
npm.cmd run open:feedback-export
```

Daily beta report:

```powershell
npm.cmd run beta:report
```

Full beta snapshot:

```powershell
npm.cmd run beta:snapshot
```

This creates a text report, feedback CSV, and project backup.

Show latest beta report, feedback CSV, and backup paths:

```powershell
npm.cmd run beta:latest
```

Read the latest beta report:

```powershell
npm.cmd run beta:read-report
```

Before inviting beta testers, run:

```powershell
npm.cmd run beta:check
```

This checks the local server, Supabase connection, admin key, ingestion key, AI provider, beta subscriptions, and feedback table. It is designed for the free beta phase, so missing PayPal or Stripe is only a warning.

For a full daily beta go/no-go:

```powershell
npm.cmd run beta:day
```

This runs code syntax checks and beta readiness. It prints `GO` only when the free beta can continue safely.

If you need the detailed report after `beta:day`, wait about 60 seconds, then run:

```powershell
npm.cmd run beta:report
```

Generate a beta invite and tester checklist:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30
```

If the user already exists, the script prints the exact access command to grant the plan. If not, ask the tester to create an account first, then rerun the invite command.

Generate the invite and grant access in one step:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30 -Grant
```

For testers outside your computer, use a hosted/public URL:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/beta-invite.ps1 -Email "tester@example.com" -Plan Starter -Days 30 -Grant -PublicUrl "https://your-public-domain.com"
```

## Production Blocks Remaining

1. Run `supabase/017_ai_usage_quotas.sql` for persistent real-user AI quotas.
2. Rotate any API keys pasted during setup.
3. Choose hosting for the Node server.
4. Decide production AI provider: paid API or hosted Ollama.
5. Connect Stripe or PayPal only when a real account is ready.
6. Disable demo AI in production with `ALLOW_DEMO_AI=false`.
7. Restrict CORS to the final domain.
8. Move demo/local-only settings out of production `.env`.

`npm.cmd run prod:check` should fail locally because demo mode and localhost URLs are intentionally enabled for development. It should pass only after production domain, CORS, payment or launch mode, and demo restrictions are finalized.
