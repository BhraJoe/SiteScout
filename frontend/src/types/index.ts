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
}
