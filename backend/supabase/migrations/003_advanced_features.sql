-- SiteScout Advanced Features Migration
-- Adds teams/workspaces, website audits, outreach emails, SMS, scheduled discovery jobs,
-- proposal templates, and lead conversion scoring.

-- ============================================================
-- 1. TEAMS & WORKSPACES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.teams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (team_id, user_id)
);

-- Lead assignments within teams
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS conversion_score INTEGER DEFAULT 0 CHECK (conversion_score >= 0 AND conversion_score <= 100);

CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON public.leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_team_id ON public.leads(team_id);
CREATE INDEX IF NOT EXISTS idx_leads_conversion_score ON public.leads(conversion_score);

CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON public.team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON public.team_members(user_id);

-- ============================================================
-- 2. WEBSITE AUDITS (tech stack & SEO audit)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.website_audits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    score INTEGER,
    cms_detected TEXT,
    ssl_detected BOOLEAN,
    mobile_friendly BOOLEAN,
    page_speed_score INTEGER,
    meta_title TEXT,
    meta_description TEXT,
    has_analytics BOOLEAN,
    has_schema BOOLEAN,
    issues JSONB DEFAULT '[]'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    audited_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_website_audits_business_id ON public.website_audits(business_id);
CREATE INDEX IF NOT EXISTS idx_website_audits_lead_id ON public.website_audits(lead_id);
CREATE INDEX IF NOT EXISTS idx_website_audits_user_id ON public.website_audits(user_id);
CREATE INDEX IF NOT EXISTS idx_website_audits_status ON public.website_audits(status);

-- ============================================================
-- 3. OUTREACH EMAILS (AI-generated)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.outreach_emails (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    channel TEXT NOT NULL DEFAULT 'email' CHECK (channel IN ('email', 'whatsapp', 'sms')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'failed')),
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_outreach_emails_lead_id ON public.outreach_emails(lead_id);
CREATE INDEX IF NOT EXISTS idx_outreach_emails_user_id ON public.outreach_emails(user_id);
CREATE INDEX IF NOT EXISTS idx_outreach_emails_status ON public.outreach_emails(status);

-- ============================================================
-- 4. SMS MESSAGES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.sms_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'sent', 'failed', 'delivered')),
    provider_message_id TEXT,
    error_message TEXT,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sms_messages_lead_id ON public.sms_messages(lead_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_user_id ON public.sms_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_sms_messages_status ON public.sms_messages(status);

-- ============================================================
-- 5. SCHEDULED DISCOVERY JOBS (auto-discovery cron)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.scheduled_discovery_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Ghana',
    region TEXT,
    city TEXT,
    category TEXT,
    cron_expression TEXT NOT NULL DEFAULT '0 9 * * 1',
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    total_runs INTEGER DEFAULT 0,
    total_found INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheduled_discovery_jobs_user_id ON public.scheduled_discovery_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_scheduled_discovery_jobs_active ON public.scheduled_discovery_jobs(is_active);
CREATE INDEX IF NOT EXISTS idx_scheduled_discovery_jobs_next_run ON public.scheduled_discovery_jobs(next_run_at);

-- ============================================================
-- 6. PROPOSAL TEMPLATES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.proposal_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT 'Website Development Proposal',
    price_tier TEXT NOT NULL DEFAULT 'starter' CHECK (price_tier IN ('starter', 'growth', 'enterprise')),
    price_amount INTEGER NOT NULL DEFAULT 500,
    currency TEXT NOT NULL DEFAULT 'USD',
    timeline_days INTEGER NOT NULL DEFAULT 14,
    includes_seo BOOLEAN DEFAULT true,
    includes_hosting BOOLEAN DEFAULT true,
    includes_maintenance BOOLEAN DEFAULT false,
    content_blocks JSONB DEFAULT '[]'::jsonb,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_proposal_templates_user_id ON public.proposal_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_proposal_templates_default ON public.proposal_templates(user_id, is_default);

-- ============================================================
-- 7. ENABLE ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outreach_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sms_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_discovery_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_templates ENABLE ROW LEVEL SECURITY;

-- Teams: members can see teams they belong to
DROP POLICY IF EXISTS teams_select_member ON public.teams;
CREATE POLICY teams_select_member
ON public.teams FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.team_members
        WHERE team_members.team_id = teams.id
          AND team_members.user_id = (SELECT auth.uid())
    )
);

DROP POLICY IF EXISTS teams_insert_owner ON public.teams;
CREATE POLICY teams_insert_owner
ON public.teams FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = owner_id);

DROP POLICY IF EXISTS teams_update_owner ON public.teams;
CREATE POLICY teams_update_owner
ON public.teams FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = owner_id)
WITH CHECK ((SELECT auth.uid()) = owner_id);

-- Team members: members can see memberships for their teams
DROP POLICY IF EXISTS team_members_select_member ON public.team_members;
CREATE POLICY team_members_select_member
ON public.team_members FOR SELECT TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    OR EXISTS (
        SELECT 1 FROM public.team_members tm
        WHERE tm.team_id = team_members.team_id
          AND tm.user_id = (SELECT auth.uid())
    )
);

DROP POLICY IF EXISTS team_members_insert_owner ON public.team_members;
CREATE POLICY team_members_insert_owner
ON public.team_members FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.teams
        WHERE teams.id = team_members.team_id
          AND teams.owner_id = (SELECT auth.uid())
    )
);

-- Website audits: owner can manage their own
DROP POLICY IF EXISTS website_audits_select_own ON public.website_audits;
CREATE POLICY website_audits_select_own
ON public.website_audits FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS website_audits_insert_own ON public.website_audits;
CREATE POLICY website_audits_insert_own
ON public.website_audits FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

-- Outreach emails: owner can manage their own
DROP POLICY IF EXISTS outreach_emails_select_own ON public.outreach_emails;
CREATE POLICY outreach_emails_select_own
ON public.outreach_emails FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS outreach_emails_insert_own ON public.outreach_emails;
CREATE POLICY outreach_emails_insert_own
ON public.outreach_emails FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

-- SMS messages: owner can manage their own
DROP POLICY IF EXISTS sms_messages_select_own ON public.sms_messages;
CREATE POLICY sms_messages_select_own
ON public.sms_messages FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS sms_messages_insert_own ON public.sms_messages;
CREATE POLICY sms_messages_insert_own
ON public.sms_messages FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

-- Scheduled discovery jobs: owner can manage their own
DROP POLICY IF EXISTS scheduled_discovery_jobs_select_own ON public.scheduled_discovery_jobs;
CREATE POLICY scheduled_discovery_jobs_select_own
ON public.scheduled_discovery_jobs FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS scheduled_discovery_jobs_insert_own ON public.scheduled_discovery_jobs;
CREATE POLICY scheduled_discovery_jobs_insert_own
ON public.scheduled_discovery_jobs FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS scheduled_discovery_jobs_update_own ON public.scheduled_discovery_jobs;
CREATE POLICY scheduled_discovery_jobs_update_own
ON public.scheduled_discovery_jobs FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- Proposal templates: owner can manage their own
DROP POLICY IF EXISTS proposal_templates_select_own ON public.proposal_templates;
CREATE POLICY proposal_templates_select_own
ON public.proposal_templates FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS proposal_templates_insert_own ON public.proposal_templates;
CREATE POLICY proposal_templates_insert_own
ON public.proposal_templates FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS proposal_templates_update_own ON public.proposal_templates;
CREATE POLICY proposal_templates_update_own
ON public.proposal_templates FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- ============================================================
-- 8. GRANTS
-- ============================================================

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.teams TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.team_members TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.website_audits TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.outreach_emails TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.sms_messages TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.scheduled_discovery_jobs TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.proposal_templates TO authenticated;

-- ============================================================
-- 9. SEED DEFAULT PROPOSAL TEMPLATES (per user on signup via app logic, not here)
-- ============================================================

-- End of migration 003