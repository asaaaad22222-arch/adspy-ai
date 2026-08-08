# Security Notes

## Secrets

Never put secret keys in frontend files such as `app.js`, `config.js`, or `index.html`.

Keep these values in `.env` only:

- `OPENAI_API_KEY`
- Future Stripe secret keys
- Future PayPal secret keys
- Future Supabase service role keys

The `.env` file is ignored by Git.

For production, copy `.env.production.example` into your hosting provider settings and replace every placeholder with a real server-side value. Do not commit `.env.production`.

## Public Keys

The Supabase anon publishable key in `config.js` is allowed in the browser. Row Level Security must stay enabled in Supabase.

## Local Services

Run two local services during development:

```powershell
npm.cmd run server
python -m http.server 4173 --bind 127.0.0.1
```

## Production Rules

- Serve the frontend over HTTPS.
- Restrict CORS to the production domain.
- Use server-side endpoints for OpenAI, Stripe, PayPal, scraping, and privileged Supabase writes.
- Do not expose OpenAI, Stripe, PayPal, or Supabase service-role secrets to the browser.
