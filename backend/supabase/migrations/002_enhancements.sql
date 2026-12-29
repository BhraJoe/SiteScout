-- SiteScout Database Enhancements Migration
-- Adds automatic profile creation, opportunity breakdown fields, website verification details, and stronger duplicate/indexing support.

-- Add missing enrichment & scoring columns to businesses
ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 2),
  ADD COLUMN IF NOT EXISTS user_rating_count INTEGER,
  ADD COLUMN IF NOT EXISTS business_status TEXT,
  ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS opportunity_breakdown JSONB,
  ADD COLUMN IF NOT EXISTS website_check_details JSONB;

-- Add enrichment & scoring breakdown columns to leads
ALTER TABLE leads
  ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS opportunity_breakdown JSONB;

-- Additional useful indexes
CREATE INDEX IF NOT EXISTS idx_businesses_name ON businesses USING gin (to_tsvector('english', name));
CREATE INDEX IF NOT EXISTS idx_businesses_created_at ON businesses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_lead_activities_created_at ON lead_activities(created_at DESC);

-- Prevent duplicate manual leads per user (same name + city + region when not linked to a business_id)
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_unique_name_location_per_user
  ON leads (user_id, LOWER(TRIM(name)), LOWER(TRIM(city)), LOWER(TRIM(region)))
  WHERE business_id IS NULL;

-- Proper unique constraint on businesses for upsert support (external_id, discovery_source)
-- Replaces the partial index from 001_initial_schema.sql so ON CONFLICT upserts work
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'businesses_external_id_discovery_source_key'
      AND conrelid = 'businesses'::regclass
  ) THEN
    ALTER TABLE businesses
      ADD CONSTRAINT businesses_external_id_discovery_source_key
      UNIQUE (external_id, discovery_source);
  END IF;
END $$;

-- Drop the partial unique index from migration 001 (superseded by the constraint above)
DROP INDEX IF EXISTS idx_businesses_external_id_unique;

-- Ensure additional authorized directory sources are seeded cleanly
INSERT INTO discovery_sources (name, is_available, requires_api_key)
VALUES
  ('Google Places', false, true),
  ('BusinessGhana', false, false),
  ('Yellow Pages Ghana', false, false),
  ('GhanaYello', false, false)
ON CONFLICT (name) DO NOTHING;

-- Automatically create a profile row whenever a new user signs up in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, country)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'country', 'Ghana')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Allow users to delete their own activities if needed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'lead_activities'
      AND policyname = 'lead_activities_delete_own'
  ) THEN
    CREATE POLICY lead_activities_delete_own
      ON lead_activities
      FOR DELETE
      USING (auth.uid() = user_id);
  END IF;
END $$;
