# Production Checklist

This project is moving from prototype to secure SaaS. Use this checklist to make every feature real, testable, and safe.

## Current Status

- Frontend UI: built.
- Frontend local serving: available through the Node backend at `http://127.0.0.1:3001/`.
- Supabase Auth: connected from the browser.
- Supabase schema: available in `supabase/schema.sql`.
- OpenAI backend: connected through `server.js`.
- OpenAI endpoints: protected by Supabase bearer token, with local demo mode allowed by `ALLOW_DEMO_AI`.
- OpenAI paid access: backend blocks AI generation unless the user is demo or has an active subscription.
- Local AI fallback: backend can use Ollama through `OLLAMA_URL` and `OLLAMA_MODEL` when OpenAI is unavailable.
- Sensitive backend endpoints: protected by basic in-memory rate limits for AI, checkout, and ingestion.
- AI usage quotas: daily limits are enforced by plan. Demo uses memory; real users can use Supabase persistence after running `supabase/017_ai_usage_quotas.sql`.
- AI usage visibility: `/api/me/ai-usage` exposes the current limit, used count, remaining count, reset time, and persistence mode.
- Generated AI scripts: saved to Supabase when the user is signed in.
- Hook Finder results: can be saved to the Supabase hook library after running `supabase/003_hooks_library.sql`.
- Saved Ads: can be stored per user after running `supabase/004_saved_ads.sql`.
- Product Finder: can load user products from Supabase after running `supabase/005_products_finder.sql`.
- Product Finder filters: market, niche, platform, engagement, and max price after running `supabase/007_products_market_filters.sql`.
- Product duplicates: product store URLs can be made unique per user after running `supabase/013_products_unique_seed.sql`.
- Ad Search: can load user ads from Supabase with market/niche/platform filters after running `supabase/008_ads_search_market.sql`.
- Manual ad creation: Ad Search includes an Add Ad form that inserts into Supabase after running `supabase/008_ads_search_market.sql`.
- YouTube Shorts: supported in ads and products after running `supabase/010_youtube_shorts_platform.sql`.
- PayPal: backend routes exist, but the UI is disabled until real credentials are available.
- Manual beta access: `/api/admin/grant-subscription` can grant Starter, Pro, or Business without payment when `ADMIN_API_KEY` is configured and `supabase/018_manual_beta_subscriptions.sql` has been run.
- Beta feedback: testers can submit categorized feedback after running `supabase/019_beta_feedback.sql`.
- PayPal capture: checkout return can capture approved orders and activate 30 days of access after running `supabase/016_paypal_subscriptions.sql`.
- Stripe: backend checkout/webhook code is kept for later, but hidden from the launch UI unless a supported legal setup is available.
- Stripe subscriptions: webhook and `subscriptions` table are scaffolded after running `supabase/015_subscriptions.sql`.
- External ad ingestion: `/api/import-ads` is available after running `supabase/012_ingestion_tracking.sql` and adding server-only ingestion secrets.
- External product ingestion: `/api/import-products` is available after running `supabase/014_products_import_upsert.sql`.
- Ads/products/hooks/scripts persistence: connected progressively; demo data remains as fallback for empty accounts.

## Required Secrets

Keep these in `.env`, never in frontend files:

```env
OPENAI_API_KEY=sk-...
PORT=3001
FRONTEND_ORIGINS=http://127.0.0.1:4173,http://localhost:4173
SUPABASE_URL=https://ovyknqcxvhdxtrxiuhbr.supabase.co
SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=...
INGESTION_API_KEY=...
ALLOW_DEMO_AI=true

STRIPE_SECRET_KEY=sk_test_...
STRIPE_PRICE_STARTER=price_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_BUSINESS=price_...
STRIPE_WEBHOOK_SECRET=whsec_...

PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
PAYPAL_ENV=sandbox
```

## Feature Completion Order

1. Supabase database persistence
   - Run `supabase/002_scripts_metadata.sql`.
   - Load and manually create ads in `ads`. Done after running `supabase/008_ads_search_market.sql`.
   - Load products from `products`. Done after running `supabase/005_products_finder.sql`.
   - Load hook library from `hooks`.
   - Save generated scripts to `scripts`. Done for signed-in users.
   - Save Hook Finder results to `hooks`. Done after running `supabase/003_hooks_library.sql`.
   - Save ad cards to `saved_ads`. Done after running `supabase/004_saved_ads.sql`.

2. AI
   - Keep OpenAI server-side only.
   - Use Ollama only as a local/dev fallback, not as a production SLA unless hosted deliberately.
   - Store generated scripts in Supabase.
   - Add structured JSON output for more reliable rendering.
   - Add per-user rate limits. Daily plan quotas are available; run `supabase/017_ai_usage_quotas.sql` before relying on persistent real-user usage.

3. Payments
   - Create Stripe checkout endpoint. Done.
   - Create Stripe webhook endpoint. Done.
- Create PayPal order endpoint. Done, but hidden from the UI until credentials are available.
   - Capture PayPal order after approval. Done.
   - Store subscription status in Supabase. Done for Stripe after running `supabase/015_subscriptions.sql`.
   - Lock paid features by plan. Started for AI endpoints and frontend AI actions.
   - For beta without payments, use manual grants through `/api/admin/grant-subscription`.

4. Scraping
   - Use n8n or a dedicated scraping API.
   - Do not scrape from the browser.
   - Save normalized ads through `POST /api/import-ads`.
   - Save normalized products through `POST /api/import-products`.
   - Keep `SUPABASE_SERVICE_ROLE_KEY` and `INGESTION_API_KEY` server-side only.
   - Include source, source ad id, date, platform, advertiser, and creative URL fields.

5. Security hardening
   - Disable demo mode in production: `ALLOW_DEMO_AI=false`.
   - Restrict `FRONTEND_ORIGINS` to the production domain.
   - Rotate any API key that was pasted into chat.
   - Keep RLS enabled on every user table.
   - Replace local in-memory rate limiting with Redis or provider-level rate limiting before scaling to multiple servers.

## Local Run

Start the Node server:

```powershell
cd C:\Users\HP\Documents\spytool
npm.cmd run server
```

Open:

```text
http://127.0.0.1:3001/index.html
```

Check service health:

```powershell
npm.cmd run health
```

Run validation:

```powershell
npm.cmd test
```
