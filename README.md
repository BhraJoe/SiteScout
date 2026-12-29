# SiteScout – Business Discovery & Website Opportunity Finder

SiteScout is a business discovery and lead-generation platform built for web developers and digital agencies to discover businesses—starting in Ghana across all 16 regions—that lack a standalone website, verify their online presence, score opportunities transparently (0–100), and manage outreach through a private lead pipeline.

## Architecture

SiteScout is built as **two strictly independent Next.js applications**:

- **`frontend/`** (port `3000`) — Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style components, Lucide React, React Hook Form, Zod, Recharts.
- **`backend/`** (port `4000`) — Next.js App Router Route Handlers, TypeScript, Supabase, Zod, modular business discovery & verification services.

The frontend communicates exclusively with the backend REST API (`/api/v1`) over JSON (plus `text/csv` for lead exports), attaching Supabase JWT bearer tokens for authentication and authorization.

```text
sitescout/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/          # /login, /register, /forgot-password, /reset-password
│   │   │   ├── (dashboard)/     # /dashboard, /find-businesses, /businesses/[id],
│   │   │   │                    # /leads, /leads/[id], /no-website, /contacted,
│   │   │   │                    # /interested, /converted, /settings
│   │   ├── components/          # ui, dashboard, businesses, leads, navigation, shared
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/            # REST API client
│   │   └── types/
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── app/api/v1/          # auth, dashboard, businesses, leads, activities, integrations, export
│   │   ├── config/              # env & Ghana regions/categories constants
│   │   ├── lib/                 # Supabase admin/anon clients, validation, API response helpers
│   │   ├── middleware/          # CORS & rate limiting
│   │   ├── modules/             # auth, businesses, discovery, integrations, leads, users
│   │   └── types/
│   ├── supabase/migrations/     # 001_initial_schema.sql, 002_enhancements.sql
│   ├── .env.example
│   └── package.json
│
├── README.md
└── .gitignore
```

## Local Development Setup

### Prerequisites

- Node.js 20+
- npm
- A Supabase project
- A Google Places API (New) key

### 1. Install Dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):**
```bash
cp backend/.env.example backend/.env
```
Set:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_PLACES_API_KEY`
- `FRONTEND_URL=http://localhost:3000`

**Frontend (`frontend/.env.local`):**
```bash
cp frontend/.env.example frontend/.env.local
```
Set:
- `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL=http://localhost:3000`

### 3. Apply Database Migrations

Run the SQL migrations in order in your Supabase SQL Editor or via Supabase CLI:
1. `backend/supabase/migrations/001_initial_schema.sql`
2. `backend/supabase/migrations/002_enhancements.sql`

### 4. Run Both Applications

Terminal 1 (Backend on port 4000):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend on port 3000):
```bash
cd frontend
npm run dev
```

## Running Tests & Verification

```bash
# Backend tests, typecheck & build
cd backend
npm test
npx tsc --noEmit
npm run build

# Frontend tests, typecheck & build
cd frontend
npm test
npx tsc --noEmit
npm run build
```

## Independent Deployment on Vercel

Deploy `backend/` and `frontend/` as **two separate Vercel projects**:

1. **Backend Vercel Project**
   - Root Directory: `backend`
   - Environment Variables:
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - `GOOGLE_PLACES_API_KEY`
     - `FRONTEND_URL=https://your-frontend-domain.vercel.app`

2. **Frontend Vercel Project**
   - Root Directory: `frontend`
   - Environment Variables:
     - `NEXT_PUBLIC_API_URL=https://your-backend-domain.vercel.app/api/v1`
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `NEXT_PUBLIC_SITE_URL=https://your-frontend-domain.vercel.app`

3. **Supabase Production Auth URLs**
   - In Supabase Dashboard → Authentication → URL Configuration:
     - Set **Site URL** to `https://your-frontend-domain.vercel.app`
     - Add `https://your-frontend-domain.vercel.app/reset-password` to **Redirect URLs**.

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` and `GOOGLE_PLACES_API_KEY` live strictly in `backend/` and are never exposed to the browser.
- Row Level Security (RLS) isolates user-owned `leads`, `lead_notes`, `lead_activities`, and `searches`.
- Business discovery does not fabricate directory data: sources without authorized APIs (such as BusinessGhana and Yellow Pages Ghana) are explicitly reported as unavailable until configured.
