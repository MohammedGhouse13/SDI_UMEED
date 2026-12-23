# SDI Ummeed Hyderabad

**Organization:** Sunni Dawate Islami Hyderabad  
**Tagline:** *Discover Your Potential. Find Your Direction. Build Your Future.*  
**Primary Location:** Hyderabad, Telangana, India (Multi-branch ready)

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router v6, TanStack Query, Recharts, Lucide Icons, i18next (English, Urdu RTL, Hindi, Telugu)
- **Backend Architecture:** Supabase PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security (RLS), PostgreSQL RPC functions, Edge Functions
- **Testing:** Vitest, TypeScript strict checking (`tsc --noEmit`)
- **Deployment:** Netlify (`netlify.toml`) & Vercel (`vercel.json`) SPA-ready configs

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict verification
npm run test        # Vitest unit tests
npm run build       # Production build -> dist/
```

## Official Logo Asset
Per brand rules, no official Arabic calligraphy has been recreated or invented. Place the official supplied logo artwork at:
`public/assets/sdi-ummeed-logo.png`

## Environment Variables
See `.env.example`:
- `VITE_SUPABASE_URL` — Public Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Public anon/publishable key only
- `VITE_ENABLE_DEMO_MODE` — `true` enables clearly labelled Local Demo Mode when Supabase credentials are absent

**Security Note:** Never expose `SUPABASE_SERVICE_ROLE_KEY` or email service keys (`RESEND_API_KEY`) in frontend code.

## Database & Backend Setup
Ordered SQL migrations live in `supabase/migrations/`:
1. `0001_initial_schema.sql` — Normalized multi-branch schema (33 tables + indexes + triggers)
2. `0002_rls_and_rpcs.sql` — Security helpers, RLS policies for all tables, confidential mentor note protection, parent consent gating, and atomic RPCs (`book_appointment_safe`, `approve_registration_request`)
3. `supabase/seed.sql` — Initial organisation, Hyderabad branch, zones, and system settings
4. `supabase/functions/send-notification-email/index.ts` — Server-side email notification Edge Function

See `DEPLOYMENT.md` for step-by-step launch instructions.
