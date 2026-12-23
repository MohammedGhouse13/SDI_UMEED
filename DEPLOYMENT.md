# SDI Ummeed Hyderabad — Deployment & Launch Guide

## 1. Create Supabase Project
1. Create a new project in the Supabase Dashboard (region: South Asia / Mumbai `ap-south-1` recommended for Hyderabad latency).
2. Run the SQL files in order inside the **SQL Editor**:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_rpcs.sql`
   - `supabase/seed.sql`
3. Verify the private Storage buckets created:
   - `educational-resources`
   - `student-reports`
4. Configure **Authentication → URL Configuration**:
   - Site URL: your production domain (e.g., `https://ummeed.example.org`)
   - Redirect URLs: add `/reset-password`

## 2. Optional Email Notification Edge Function
```bash
supabase secrets set RESEND_API_KEY=<your-resend-key> EMAIL_FROM=no-reply@<your-domain>
supabase functions deploy send-notification-email
```

## 3. Configure Production Environment Variables
In Netlify or Vercel Dashboard, set:
- `VITE_SUPABASE_URL` = your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon/publishable key
- `VITE_ENABLE_DEMO_MODE` = `false` (for production launch)

## 4. Deploy Frontend
- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- Both `netlify.toml` and `vercel.json` include SPA fallback rewrites and HTTP security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

## 5. Pre-Launch Checklist
- [ ] Supply official SDI Ummeed logo artwork (`public/assets/sdi-ummeed-logo.png`).
- [ ] Replace sample programmes, events, team placeholders, and contact email/phone with verified SDI Hyderabad records.
- [ ] Conduct human linguistic review of Urdu, Hindi, and Telugu translations.
- [ ] Complete legal review of draft Privacy Policy and Terms & Conditions (including minor safeguarding policies).
- [ ] Bootstrap the first `super_admin` user in `public.user_roles` via the Supabase SQL Editor.
- [ ] Disable demo mode (`VITE_ENABLE_DEMO_MODE=false`) before public release.
