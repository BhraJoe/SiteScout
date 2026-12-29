
-- ============================================================
-- SITESCOUT DATABASE
-- Phase 3: Safe, repeatable migration
-- Supabase / PostgreSQL
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    country TEXT DEFAULT 'Ghana',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. DISCOVERY SOURCES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.discovery_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    is_available BOOLEAN NOT NULL DEFAULT false,
    requires_api_key BOOLEAN NOT NULL DEFAULT true,
    last_checked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. BUSINESSES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Ghana',
    region TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    website_status TEXT NOT NULL DEFAULT 'needs_verification'
        CHECK (website_status IN (
            'no_website',
            'website_found',
            'needs_verification',
            'website_unavailable'
        )),
    discovery_source TEXT NOT NULL,
    description TEXT,
    place_id TEXT,
    external_id TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    opportunity_score INTEGER DEFAULT 0
        CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
    last_verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. LEADS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    business_id UUID REFERENCES public.businesses(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'Ghana',
    region TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    email TEXT,
    website TEXT,
    website_status TEXT NOT NULL DEFAULT 'needs_verification'
        CHECK (website_status IN (
            'no_website',
            'website_found',
            'needs_verification',
            'website_unavailable'
        )),
    discovery_source TEXT NOT NULL,
    description TEXT,
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'new'
        CHECK (status IN (
            'new',
            'not_contacted',
            'contacted',
            'interested',
            'follow_up_required',
            'not_interested',
            'converted',
            'lost'
        )),
    date_discovered TIMESTAMPTZ DEFAULT NOW(),
    last_contacted_at TIMESTAMPTZ,
    follow_up_date TIMESTAMPTZ,
    opportunity_score INTEGER DEFAULT 0
        CHECK (opportunity_score >= 0 AND opportunity_score <= 100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. LEAD NOTES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.lead_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. LEAD ACTIVITIES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.lead_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL,
    description TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. SEARCHES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.searches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    country TEXT,
    region TEXT,
    city TEXT,
    category TEXT,
    name TEXT,
    website_status TEXT,
    discovery_source TEXT,
    results_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_businesses_category
    ON public.businesses(category);

CREATE INDEX IF NOT EXISTS idx_businesses_country_region_city
    ON public.businesses(country, region, city);

CREATE INDEX IF NOT EXISTS idx_businesses_website_status
    ON public.businesses(website_status);

CREATE INDEX IF NOT EXISTS idx_businesses_discovery_source
    ON public.businesses(discovery_source);

CREATE INDEX IF NOT EXISTS idx_businesses_opportunity_score
    ON public.businesses(opportunity_score);

CREATE INDEX IF NOT EXISTS idx_businesses_external_id_unique
    ON public.businesses(external_id, discovery_source)
    WHERE external_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_leads_user_id
    ON public.leads(user_id);

CREATE INDEX IF NOT EXISTS idx_leads_status
    ON public.leads(status);

CREATE INDEX IF NOT EXISTS idx_leads_website_status
    ON public.leads(website_status);

CREATE INDEX IF NOT EXISTS idx_leads_category
    ON public.leads(category);

CREATE INDEX IF NOT EXISTS idx_leads_follow_up_date
    ON public.leads(follow_up_date);

CREATE INDEX IF NOT EXISTS idx_leads_business_id
    ON public.leads(business_id);

CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_unique_business_per_user
    ON public.leads(user_id, business_id)
    WHERE business_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_lead_notes_lead_id
    ON public.lead_notes(lead_id);

CREATE INDEX IF NOT EXISTS idx_lead_notes_user_id
    ON public.lead_notes(user_id);

CREATE INDEX IF NOT EXISTS idx_lead_activities_lead_id
    ON public.lead_activities(lead_id);

CREATE INDEX IF NOT EXISTS idx_lead_activities_user_id
    ON public.lead_activities(user_id);

CREATE INDEX IF NOT EXISTS idx_lead_activities_activity_type
    ON public.lead_activities(activity_type);

CREATE INDEX IF NOT EXISTS idx_searches_user_id
    ON public.searches(user_id);

CREATE INDEX IF NOT EXISTS idx_searches_created_at
    ON public.searches(created_at);

CREATE INDEX IF NOT EXISTS idx_searches_user_created_at
    ON public.searches(user_id, created_at DESC);

-- ============================================================
-- 9. ENABLE ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discovery_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.searches ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 10. POLICIES
-- Drop and recreate named policies so this migration is repeatable.
-- ============================================================

DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;

CREATE POLICY profiles_select_own
ON public.profiles FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = id);

CREATE POLICY profiles_insert_own
ON public.profiles FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY profiles_update_own
ON public.profiles FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);


DROP POLICY IF EXISTS businesses_select_authenticated ON public.businesses;

CREATE POLICY businesses_select_authenticated
ON public.businesses FOR SELECT TO authenticated
USING (true);


DROP POLICY IF EXISTS leads_select_own ON public.leads;
DROP POLICY IF EXISTS leads_insert_own ON public.leads;
DROP POLICY IF EXISTS leads_update_own ON public.leads;
DROP POLICY IF EXISTS leads_delete_own ON public.leads;

CREATE POLICY leads_select_own
ON public.leads FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY leads_insert_own
ON public.leads FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY leads_update_own
ON public.leads FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY leads_delete_own
ON public.leads FOR DELETE TO authenticated
USING ((SELECT auth.uid()) = user_id);


DROP POLICY IF EXISTS lead_notes_select_own ON public.lead_notes;
DROP POLICY IF EXISTS lead_notes_insert_own ON public.lead_notes;
DROP POLICY IF EXISTS lead_notes_update_own ON public.lead_notes;
DROP POLICY IF EXISTS lead_notes_delete_own ON public.lead_notes;

CREATE POLICY lead_notes_select_own
ON public.lead_notes FOR SELECT TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_notes.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY lead_notes_insert_own
ON public.lead_notes FOR INSERT TO authenticated
WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_notes.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY lead_notes_update_own
ON public.lead_notes FOR UPDATE TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_notes.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_notes.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY lead_notes_delete_own
ON public.lead_notes FOR DELETE TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_notes.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);


DROP POLICY IF EXISTS lead_activities_select_own ON public.lead_activities;
DROP POLICY IF EXISTS lead_activities_insert_own ON public.lead_activities;

CREATE POLICY lead_activities_select_own
ON public.lead_activities FOR SELECT TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_activities.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY lead_activities_insert_own
ON public.lead_activities FOR INSERT TO authenticated
WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1 FROM public.leads
        WHERE leads.id = lead_activities.lead_id
          AND leads.user_id = (SELECT auth.uid())
    )
);


DROP POLICY IF EXISTS discovery_sources_select_authenticated
ON public.discovery_sources;

CREATE POLICY discovery_sources_select_authenticated
ON public.discovery_sources FOR SELECT TO authenticated
USING (true);


DROP POLICY IF EXISTS searches_select_own ON public.searches;
DROP POLICY IF EXISTS searches_insert_own ON public.searches;

CREATE POLICY searches_select_own
ON public.searches FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY searches_insert_own
ON public.searches FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);


-- ============================================================
-- 11. UPDATED_AT FUNCTION AND TRIGGERS
-- ============================================================

CREATE OR REPLACE FUNCTION public.sitescout_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = pg_catalog.now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_businesses_updated_at ON public.businesses;
DROP TRIGGER IF EXISTS update_leads_updated_at ON public.leads;

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.sitescout_update_updated_at();

CREATE TRIGGER update_businesses_updated_at
BEFORE UPDATE ON public.businesses
FOR EACH ROW
EXECUTE FUNCTION public.sitescout_update_updated_at();

CREATE TRIGGER update_leads_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW
EXECUTE FUNCTION public.sitescout_update_updated_at();


-- ============================================================
-- 12. PERMISSIONS
-- ============================================================

GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE
ON public.profiles TO authenticated;

GRANT SELECT
ON public.businesses TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.leads TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.lead_notes TO authenticated;

GRANT SELECT, INSERT
ON public.lead_activities TO authenticated;

GRANT SELECT
ON public.discovery_sources TO authenticated;

GRANT SELECT, INSERT
ON public.searches TO authenticated;


-- ============================================================
-- 13. SEED DISCOVERY SOURCES
-- ============================================================

INSERT INTO public.discovery_sources (
    name,
    is_available,
    requires_api_key
)
VALUES
    ('Google Places', false, true),
    ('BusinessGhana', false, false),
    ('Yellow Pages Ghana', false, false)
ON CONFLICT (name) DO NOTHING;


-- ============================================================
-- END OF SITESCOUT MIGRATION
-- ============================================================
