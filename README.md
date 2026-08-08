# AdSpy AI

Static first build of the AI Ad Spy Tool SaaS from `adspy prompts.docx`.

## What is included

- Email/password auth screens with local demo session storage.
- Responsive SaaS dashboard.
- Ad search filters by platform, niche, advertiser, creative type, and engagement.
- Ad breakdown page with preview, metrics, hooks, angle, audience, and AI insight.
- Hook library, product finder, saved ads, AI script generator, and subscription plans.
- SEO metadata on the main app.
- SEO landing page at `winning-ads-examples.html`.
- Supabase/Postgres schema and RLS policies in `supabase/schema.sql`.

## Run Locally

Start the single local server:

```powershell
cd C:\Users\HP\Documents\spytool
npm.cmd run server
```

Then visit:

```text
http://127.0.0.1:3001/index.html
```

Check backend, AI, Supabase, payments, and ingestion status:

```powershell
npm.cmd run health
```

Validate JavaScript before editing/deploying:

```powershell
npm.cmd test
```

## Demo login

Use demo mode from the login screen. The default demo identity is:

```text
demo@adspy.ai
demo1234
```

## Next backend step

The local backend is active in `server.js`. Supabase Auth, Supabase persistence, local Ollama AI, protected AI endpoints, and ingestion endpoints are connected. Payments are intentionally disabled in the UI until real PayPal or Stripe credentials are available.

## Production checklist

See `PRODUCTION_CHECKLIST.md` for the secure completion path: Supabase persistence, OpenAI hardening, Stripe/PayPal, scraping, and production security.

## Beta operations

See `BETA_RUNBOOK.md` for the daily free beta workflow: go/no-go checks, tester invites, tester status, feedback exports, and backups.
