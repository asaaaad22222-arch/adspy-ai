# Backend Map

This project uses a small Node/Express backend in `server.js`.

## Main Backend File

- `server.js`
  - Starts the API server on `PORT` from `.env`, default `3001`.
  - Serves the frontend files from `/`, `/index.html`, `/app.js`, `/config.js`, `/styles.css`, and `/winning-ads-examples.html`.
  - Protects API routes with CORS, Helmet, Supabase Auth checks, ingestion keys, and rate limits.
  - Calls OpenAI from the server only.
  - Creates Stripe and PayPal checkout sessions.
  - Imports external ads and products into Supabase.

## Backend Environment

- `.env`
  - Server-only secrets.
  - Never expose this file in `config.js`, `index.html`, or GitHub.

Required backend variables:

```env
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
INGESTION_API_KEY=...
ADMIN_API_KEY=...
AI_PROVIDER=ollama
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:1b
```

Optional production or paid-launch variables are documented in `.env.production.example`.

## API Routes

- `GET /api/health`
  - Checks if the backend is running.

- `POST /api/generate-script`
  - Generates an ad script with OpenAI.
  - Requires Supabase user session, or demo mode if enabled.

- `POST /api/generate-hook-variations`
  - Generates hook variations with OpenAI.
  - Requires Supabase user session, or demo mode if enabled.

- `POST /api/import-ads`
  - Imports external ad data into Supabase.
  - Requires `x-ingestion-key`.
  - Uses `SUPABASE_SERVICE_ROLE_KEY`.

- `POST /api/import-products`
  - Imports external product data into Supabase.
  - Requires `x-ingestion-key`.
  - Uses `SUPABASE_SERVICE_ROLE_KEY`.

- `POST /api/create-stripe-checkout`
  - Creates a Stripe subscription checkout session.
  - Requires a real Supabase user.

- `POST /api/create-paypal-order`
  - Creates a PayPal checkout order.
  - Requires a real Supabase user.

- `GET /api/admin/tester-status`
  - Checks one beta tester by email.
  - Requires `x-admin-key`.

## Local Run

Start the backend and frontend from one server:

```powershell
cd C:\Users\HP\Documents\spytool
npm.cmd run server
```

Open:

```text
http://127.0.0.1:3001/
```

Optional separate static frontend:

```powershell
cd C:\Users\HP\Documents\spytool
python -m http.server 4173 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:4173/index.html
```
