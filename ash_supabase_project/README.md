# ASH — Academic Side Hustles (Supabase version)

This project is a Vite + React frontend using Supabase for auth, database, and storage, plus serverless Stripe endpoints for checkout and webhook.

## Quick local run (development)
1. Copy `.env.example` to `.env` and fill values with your Supabase & Stripe keys.
2. Create the required tables in Supabase (see supabase-init.sql) or use the UI to create tables: profiles, listings.
3. Create a storage bucket in Supabase named `resumes`.
4. Install dependencies:
   ```
   npm install
   ```
5. Start dev server:
   ```
   npm run dev
   ```
6. Open http://localhost:5173

## Deploy to Replit
1. Create a Replit and import this repo (Upload or GitHub import).
2. Add environment variables in Replit Secrets (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE, VITE_STRIPE_PUBLIC_KEY, STRIPE_SECRET_KEY, STRIPE_PRICE_ID, FRONTEND_URL, STRIPE_WEBHOOK_SECRET).
3. In Replit shell run:
   ```
   npm install
   npm run dev
   ```
4. Create storage bucket `resumes` in your Supabase project (Storage → New bucket).
5. Create tables from `supabase-init.sql` or via Supabase Table editor.

## Deploy to Vercel
- Serverless files in /api become endpoints. Add the service role and Stripe keys in Vercel environment variables.

## Notes
- Use Stripe **test keys** while testing.
- SUPABASE_SERVICE_ROLE must remain secret and used only on server side (webhook).
