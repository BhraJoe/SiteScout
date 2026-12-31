export type WebsiteStatus =
  | "no_website"
  | "website_found"
  | "needs_verification"
  | "website_unavailable"

export type LeadStatus =
  | "new"
  | "not_contacted"
  | "contacted"
  | "interested"
  | "follow_up_required"
  | "not_interested"
  | "converted"
  | "lost"

export interface OpportunityScoreBreakdown {
  score: number
  factors: {
    website_availability: number
    contact_information: number
    business_activity: number
    social_media_presence: number
    online_presence_need: number
  }
  explanation: string
}

export interface WebsiteCheckDetails {
  url: string | null
  isSocialOnly: boolean
  httpStatus?: number | null
  reachable: boolean
  reason: string
  checkedAt: string
}

export interface Business {
  id: string
  name: string
  category: string
  country: string
  region: string
  city: string
  address?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  website_status: WebsiteStatus
  discovery_source: string
  description?: string | null
  place_id?: string | null
  external_id?: string | null
  latitude?: number | null
  longitude?: number | null
  rating?: number | null
  user_rating_count?: number | null
  business_status?: string | null
  social_links?: Record<string, string> | null
  opportunity_score?: number | null
  opportunity_breakdown?: OpportunityScoreBreakdown | null
  website_check_details?: WebsiteCheckDetails | null
  last_verified_at?: string | null
  created_at: string
  updated_at: string
}

export interface Lead {
  id: string
  user_id: string
  business_id?: string | null
  name: string
  category: string
  country: string
  region: string
  city: string
  address?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  website_status: WebsiteStatus
  discovery_source: string
  description?: string | null
  notes?: string | null
  status: LeadStatus
  date_discovered: string
  last_contacted_at?: string | null
  follow_up_date?: string | null
  opportunity_score?: number | null
  opportunity_breakdown?: OpportunityScoreBreakdown | null
  social_links?: Record<string, string> | null
  conversion_score?: number | null
  created_at: string
  updated_at: string
}

export interface LeadNote {
  id: string
  lead_id: string
  user_id: string
  content: string
  created_at: string
}

export interface LeadActivity {
  id: string
  lead_id: string
  user_id: string
  activity_type: string
  description: string
  metadata?: Record<string, unknown> | null
  created_at: string
}

export interface DiscoverySourceStatus {
  name: string
  available: boolean
  requiresApiKey: boolean
  type: "api" | "directory"
  message: string
  lastChecked: string
}

export interface SearchFilters {
  country?: string
  region?: string
  city?: string
  category?: string
  name?: string
  website_status?: WebsiteStatus
  discovery_source?: string
  sort_by?: "created_at" | "opportunity_score" | "name" | "last_verified_at"
  sort_order?: "asc" | "desc"
  page_token?: string
  page?: number
  limit?: number
}

export interface BusinessListResponse {
  businesses: Business[]
  total: number
  page?: number
  limit?: number
  total_pages?: number
  source?: string
  next_page_token?: string
  errors?: string[]
}

export interface LeadListResponse {
  leads: Lead[]
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface Profile {
  id: string
  email: string
  full_name?: string | null
  avatar_url?: string | null
  country?: string | null
  created_at: string
  updated_at: string
}

export interface DashboardStats {
  total_businesses: number
  no_website: number
  website_found: number
  needs_verification: number
  website_unavailable: number
  total_leads: number
  contacted: number
  interested: number
  converted: number
  category_breakdown: Array<{ category: string; count: number; no_website: number }>
  discovery_trend: Array<{ date: string; businesses: number; leads: number }>
  recent_discoveries: Business[]
  recent_leads: Lead[]
  recent_activities: LeadActivity[]
  total_teams?: number
  total_website_audits?: number
  total_outreach_emails?: number
  total_sms_messages?: number
  total_scheduled_jobs?: number
  total_proposals?: number
}

export interface Team {
  id: string
  name: string
  slug: string
  owner_id: string
  description?: string | null
  created_at: string
  updated_at: string
  team_members?: TeamMember[]
}

export interface TeamMember {
  id: string
  team_id: string
  user_id: string
  role: "owner" | "admin" | "member"
  joined_at: string
}

export interface WebsiteAudit {
  id: string
  business_id: string
  lead_id?: string | null
  user_id: string
  url: string
  status: "pending" | "completed" | "failed"
  score?: number | null
  cms_detected?: string | null
  ssl_detected?: boolean | null
  mobile_friendly?: boolean | null
  page_speed_score?: number | null
  meta_title?: string | null
  meta_description?: string | null
  has_analytics?: boolean | null
  has_schema?: boolean | null
  issues: Array<{ type: string; severity: string; message: string }>
  recommendations: Array<{ title: string; description: string }>
  audited_at?: string | null
  created_at: string
}

export interface OutreachEmail {
  id: string
  lead_id: string
  user_id: string
  subject: string
  body: string
  channel: "email" | "whatsapp" | "sms"
  status: "draft" | "sent" | "failed"
  sent_at?: string | null
  created_at: string
}

export interface SmsMessage {
  id: string
  lead_id: string
  user_id: string
  phone: string
  message: string
  status: "queued" | "sent" | "failed" | "delivered"
  provider_message_id?: string | null
  error_message?: string | null
  sent_at?: string | null
  created_at: string
}

export interface ScheduledDiscoveryJob {
  id: string
  user_id: string
  name: string
  country: string
  region?: string | null
  city?: string | null
  category?: string | null
  cron_expression: string
  is_active: boolean
  last_run_at?: string | null
  next_run_at?: string | null
  total_runs: number
  total_found: number
  created_at: string
  updated_at: string
}

export interface ProposalTemplate {
  id: string
  user_id: string
  name: string
  title: string
  price_tier: "starter" | "growth" | "enterprise"
  price_amount: number
  currency: string
  timeline_days: number
  includes_seo: boolean
  includes_hosting: boolean
  includes_maintenance: boolean
  content_blocks: Array<{ type: string; title: string; content: string }>
  is_default: boolean
  created_at: string
  updated_at: string
}
