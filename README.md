# SiteScout – Business Discovery & Website Opportunity Finder

SiteScout is a business discovery and lead-generation platform built for web developers and digital agencies to discover businesses—starting in Ghana across all 16 regions—that lack a standalone website, verify their online presence, score opportunities transparently (0–100), and manage outreach through a private lead pipeline.

## Architecture

SiteScout is built as **two strictly independent Next.js applications**:

- **`frontend/`** (port `3000`) — Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui-style components, Lucide React, React Hook Form, Zod, Recharts, Leaflet.
- **`backend/`** (port `4000`) — Next.js App Router Route Handlers, TypeScript, Supabase, Zod, modular business discovery & verification services.

The frontend communicates exclusively with the backend REST API (`/api/v1`) over JSON (plus `text/csv` for lead exports), attaching Supabase JWT bearer tokens for authentication and authorization.

```text
sitescout/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/          # /login, /register, /forgot-password, /reset-password
│   │   │   ├── (dashboard)/     # /dashboard, /find-businesses, /businesses/[id],
│   │   │   │                    # /map, /leads, /leads/[id], /leads/[id]/conversion-score,
│   │   │   │                    # /no-website, /contacted, /interested, /converted,
│   │   │   │                    # /website-audits, /outreach, /sms, /scheduled-jobs,
│   │   │   │                    # /proposals, /teams, /settings
│   │   ├── components/          # ui, dashboard, businesses, leads, navigation, shared
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── services/            # REST API client
│   │   └── types/
│   │   ├── .env.example
│   │   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── app/api/v1/          # auth, dashboard, businesses, leads, activities, integrations, export
│   │   │                        # teams, website-audits, outreach-emails, sms-messages,
│   │   │                        # scheduled-jobs, proposals
│   │   ├── config/              # env & Ghana regions/categories constants
│   │   ├── lib/                 # Supabase admin/anon clients, validation, API response helpers
│   │   ├── middleware/          # CORS & rate limiting
│   │   ├── modules/             # auth, businesses, discovery, integrations, leads, users,
│   │   │                        # teams, website-audit, outreach, sms, scheduled-discovery,
│   │   │                        # proposals, conversion-scoring
│   │   └── types/
│   │   ├── supabase/migrations/ # 001_initial_schema.sql, 002_enhancements.sql, 003_advanced_features.sql
│   │   ├── .env.example
│   │   └── package.json
│
├── README.md
└── .gitignore
```

## Advanced Features

SiteScout includes the following advanced capabilities beyond the core discovery and lead pipeline:

### 1. Lead Conversion Scoring
Predictive scoring (0–100) that estimates how likely a lead is to convert into a website project client. Factors include website gap, contact readiness, engagement stage, follow-up readiness, and business signals. Triggered per lead via `POST /api/v1/leads/[id]/conversion-score`.

### 2. Team Workspaces
Multi-user collaboration with teams, slugs, roles (owner/admin/member), and lead assignment. Create teams, invite members by user ID, and view team-scoped leads. Routes: `GET/POST /api/v1/teams`, `GET/PATCH/DELETE /api/v1/teams/[id]`, `GET/POST /api/v1/teams/[id]/members`, `DELETE /api/v1/teams/[id]/members/[memberId]`.

### 3. Website Tech & SEO Auditor
Audit business websites for CMS detection, SSL, mobile-friendliness, page speed, meta tags, analytics, schema markup, and actionable issues/recommendations. Routes: `GET/POST /api/v1/website-audits`, `GET/PATCH/DELETE /api/v1/website-audits/[id]`.

### 4. AI Outreach Email Generator
Draft personalized outreach emails, WhatsApp, or SMS messages per lead. Store as drafts, mark as sent, and track outreach history. Routes: `GET/POST /api/v1/outreach-emails`, `GET/PATCH/DELETE /api/v1/outreach-emails/[id]`.

### 5. SMS Outreach
Queue and send SMS messages to leads with status tracking (queued, sent, failed, delivered). Integrate with an SMS provider (e.g. Twilio) for actual delivery. Routes: `GET/POST /api/v1/sms-messages`, `GET/PATCH/DELETE /api/v1/sms-messages/[id]`.

### 6. Scheduled Auto-Discovery (Cron)
Recurring background discovery jobs that run on a cron schedule (e.g. weekly per region/category) and surface new businesses directly into your pipeline. Protected cron endpoint: `POST /api/v1/scheduled-jobs/run`. Routes: `GET/POST /api/v1/scheduled-jobs`, `GET/PATCH/DELETE /api/v1/scheduled-jobs/[id]`.

### 7. Map-Based Discovery View
Interactive OpenStreetMap of Ghana showing discovered business locations with cluster markers, region/category filters, and opportunity score popups. Frontend route: `/map`.

### 8. Proposal/Quote Templates
Website project proposal templates with price tiers (starter/growth/enterprise), timeline, included services (SEO, hosting, maintenance), and default template selection. Routes: `GET/POST /api/v1/proposals`, `GET/PATCH/DELETE /api/v1/proposals/[id]`.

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
- `CRON_SECRET` (optional, protects the scheduled jobs cron endpoint)

**Frontend (`frontend/.env.local`):**
```bash
cp frontend/.env.example frontend/.env.local
```
Set:
- `API_URL=http://localhost:4000/api/v1`
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SITE_URL=http://localhost:3000`

### 3. Apply Database Migrations

Run the SQL migrations in order in your Supabase SQL Editor or via Supabase CLI:
1. `backend/supabase/migrations/001_initial_schema.sql`
2. `backend/supabase/migrations/002_enhancements.sql`
3. `backend/supabase/migrations/003_advanced_features.sql`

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

### 5. Configure Cron (Optional)

For scheduled auto-discovery, configure your platform cron (Vercel Cron, GitHub Actions, etc.) to call:
```
POST https://your-backend-domain.vercel.app/api/v1/scheduled-jobs/run
Authorization: Bearer <CRON_SECRET>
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
     - `CRON_SECRET` (optional, for scheduled jobs protection)

2. **Frontend Vercel Project**
   - Root Directory: `frontend`
   - Environment Variables:
     - `API_URL=https://your-backend-domain.vercel.app/api/v1`
     - `SUPABASE_URL`
     - `SUPABASE_ANON_KEY`
     - `SITE_URL=https://your-frontend-domain.vercel.app`

3. **Supabase Production Auth URLs**
   - In Supabase Dashboard → Authentication → URL Configuration:
     - Set **Site URL** to `https://your-frontend-domain.vercel.app`
     - Add `https://your-frontend-domain.vercel.app/reset-password` to **Redirect URLs**.

## Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` and `GOOGLE_PLACES_API_KEY` live strictly in `backend/` and are never exposed to the browser.
- Row Level Security (RLS) isolates user-owned `leads`, `lead_notes`, `lead_activities`, `searches`, `teams`, `team_members`, `website_audits`, `outreach_emails`, `sms_messages`, `scheduled_discovery_jobs`, and `proposal_templates`.
- Business discovery does not fabricate directory data: sources without authorized APIs (such as BusinessGhana and Yellow Pages Ghana) are explicitly reported as unavailable until configured.
- The scheduled jobs cron endpoint (`POST /api/v1/scheduled-jobs/run`) should be protected with `CRON_SECRET` in production.
