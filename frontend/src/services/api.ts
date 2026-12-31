import { getSupabaseBrowserClient } from "@/lib/supabase"
import type {
  Business,
  BusinessListResponse,
  DashboardStats,
  DiscoverySourceStatus,
  Lead,
  LeadActivity,
  LeadListResponse,
  LeadNote,
  LeadStatus,
  OutreachEmail,
  ProposalTemplate,
  Profile,
  ScheduledDiscoveryJob,
  SearchFilters,
  SmsMessage,
  Team,
  TeamMember,
  WebsiteAudit,
  WebsiteStatus,
} from "@/types"

const API_URL = (
  process.env.API_URL || "http://localhost:4000/api/v1"
).replace(/\/+$/, "")

export class ApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
  }
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return {}

  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

class ApiService {
  private buildUrl(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): string {
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`
    const url = new URL(`${API_URL}${path}`)
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== "" && value !== null) {
          url.searchParams.append(key, String(value))
        }
      }
    }
    return url.toString()
  }

  private async request<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<T> {
    const authHeaders = await getAuthHeaders()

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...authHeaders,
      ...(options.headers as Record<string, string>),
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include",
    })

    const payload = await response.json().catch(() => ({}))

    if (!response.ok) {
      const errObj = (payload as { error?: { message?: string; code?: string } })
        ?.error
      throw new ApiError(
        errObj?.message || `API request failed (${response.status})`,
        response.status,
        errObj?.code,
      )
    }

    if (
      payload &&
      typeof payload === "object" &&
      "success" in payload &&
      "data" in payload
    ) {
      return (payload as { data: T }).data
    }

    return payload as T
  }

  get<T>(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
  ) {
    return this.request<T>(this.buildUrl(endpoint, params))
  }

  post<T>(endpoint: string, body: unknown) {
    return this.request<T>(this.buildUrl(endpoint), {
      method: "POST",
      body: JSON.stringify(body),
    })
  }

  put<T>(endpoint: string, body: unknown) {
    return this.request<T>(this.buildUrl(endpoint), {
      method: "PUT",
      body: JSON.stringify(body),
    })
  }

  patch<T>(endpoint: string, body: unknown) {
    return this.request<T>(this.buildUrl(endpoint), {
      method: "PATCH",
      body: JSON.stringify(body),
    })
  }

  delete<T>(endpoint: string) {
    return this.request<T>(this.buildUrl(endpoint), { method: "DELETE" })
  }

  async downloadBlob(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
  ): Promise<Blob> {
    const authHeaders = await getAuthHeaders()
    const response = await fetch(this.buildUrl(endpoint, params), {
      headers: authHeaders,
      credentials: "include",
    })

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}))
      const message =
        (payload as { error?: { message?: string } })?.error?.message ||
        `Export failed (${response.status})`
      throw new ApiError(message, response.status)
    }

    return response.blob()
  }
}

export const api = new ApiService()

// Auth
export const authService = {
  login: (email: string, password: string) =>
    api.post<{
      user: { id: string; email?: string }
      session: { access_token: string; refresh_token: string; expires_at?: number }
    }>("/auth/login", { email, password }),
  register: (email: string, password: string, fullName?: string) =>
    api.post<{
      user: { id: string; email?: string }
      session: { access_token: string; refresh_token: string; expires_at?: number } | null
      message: string
    }>("/auth/register", {
      email,
      password,
      full_name: fullName,
      country: "Ghana",
    }),
  forgotPassword: (email: string) =>
    api.post<{ message: string }>("/auth/forgot-password", { email }),
  logout: () => api.post<{ message: string }>("/auth/logout", {}),
  getProfile: () =>
    api.get<{ profile: Profile; user: { id: string; email?: string } }>(
      "/auth/profile",
    ),
  updateProfile: (body: { full_name?: string; country?: string }) =>
    api.put<{ profile: Profile }>("/auth/profile", body),
  verifySession: () =>
    api.get<{ authenticated: boolean; user: { id: string; email?: string } | null }>(
      "/auth/session",
    ),
}

// Dashboard
export const dashboardService = {
  getStats: () => api.get<DashboardStats>("/dashboard"),
}

// Businesses
export const businessService = {
  discover: (filters: SearchFilters) =>
    api.post<BusinessListResponse>("/businesses/discover", filters),
  list: (params?: SearchFilters) =>
    api.get<BusinessListResponse>(
      "/businesses",
      params as Record<string, string | number | boolean | undefined>,
    ),
  get: (id: string) =>
    api.get<{ business: Business; saved_lead: Lead | null }>(
      `/businesses/${id}`,
    ),
  verifyWebsite: (id: string) =>
    api.post<{ business: Business }>(`/businesses/${id}/verify-website`, {}),
  updateWebsiteStatus: (
    id: string,
    website_status: WebsiteStatus,
    website?: string,
  ) =>
    api.put<{ business: Business }>(`/businesses/${id}/website-status`, {
      website_status,
      ...(website !== undefined ? { website } : {}),
    }),
}

// Leads
export const leadService = {
  list: (params?: {
    status?: LeadStatus
    website_status?: WebsiteStatus
    category?: string
    region?: string
    search?: string
    sort_by?: string
    sort_order?: "asc" | "desc"
    page?: number
    limit?: number
  }) => api.get<LeadListResponse>("/leads", params),
  create: (body: Partial<Lead>) => api.post<{ lead: Lead }>("/leads", body),
  get: (id: string) =>
    api.get<{ lead: Lead; notes: LeadNote[]; activities: LeadActivity[] }>(
      `/leads/${id}`,
    ),
  update: (id: string, body: Partial<Lead>) =>
    api.put<{ lead: Lead }>(`/leads/${id}`, body),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/leads/${id}`),
  updateStatus: (id: string, status: LeadStatus) =>
    api.put<{ lead: Lead }>(`/leads/${id}/status`, { status }),
}

// Activities
export const activityService = {
  createNote: (leadId: string, content: string) =>
    api.post<{ note: LeadNote }>("/activities/notes", {
      lead_id: leadId,
      content,
    }),
  list: (leadId?: string) =>
    api.get<{ activities: LeadActivity[] }>("/activities", {
      lead_id: leadId,
    }),
  recordContact: (
    leadId: string,
    channel: "phone" | "email" | "whatsapp" | "in_person" | "other" = "phone",
    notes?: string,
  ) =>
    api.post<{ activity: LeadActivity }>("/activities/contact", {
      lead_id: leadId,
      channel,
      notes,
    }),
  recordFollowUp: (leadId: string, followUpDate?: string, notes?: string) =>
    api.post<{ activity: LeadActivity }>("/activities/followup", {
      lead_id: leadId,
      follow_up_date: followUpDate,
      notes,
    }),
}

// Export
export const exportService = {
  downloadLeadsCsv: async (params?: {
    status?: LeadStatus
    website_status?: WebsiteStatus
  }) => {
    const blob = await api.downloadBlob("/export/leads/csv", params)
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `sitescout-leads-${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
  },
}

// Integrations
export const integrationService = {
  googlePlaces: () =>
    api.get<DiscoverySourceStatus & { configured: boolean }>(
      "/integrations/google-places",
    ),
  directoryStatus: () =>
    api.get<{ sources: DiscoverySourceStatus[] }>(
      "/integrations/directory-status",
    ),
  healthCheck: () =>
    api.get<{
      status: string
      timestamp: string
      services: { supabase: boolean; google_places: boolean }
    }>("/integrations/health"),
}

// Teams
export const teamService = {
  list: () => api.get<{ teams: Team[] }>("/teams"),
  create: (body: { name: string; slug: string; description?: string | null }) =>
    api.post<{ team: Team }>("/teams", body),
  get: (id: string) => api.get<{ team: Team }>(`/teams/${id}`),
  update: (id: string, body: { name?: string; slug?: string; description?: string | null }) =>
    api.patch<{ team: Team }>(`/teams/${id}`, body),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/teams/${id}`),
  members: {
    list: (teamId: string) =>
      api.get<{ members: TeamMember[] }>(`/teams/${teamId}/members`),
    add: (teamId: string, body: { user_id: string; role?: "owner" | "admin" | "member" }) =>
      api.post<{ member: TeamMember }>(`/teams/${teamId}/members`, body),
    remove: (teamId: string, memberId: string) =>
      api.delete<{ removed: boolean }>(`/teams/${teamId}/members/${memberId}`),
  },
}

// Website Audits
export const websiteAuditService = {
  list: () => api.get<{ audits: WebsiteAudit[] }>("/website-audits"),
  create: (body: { business_id?: string | null; lead_id?: string | null; url?: string | null }) =>
    api.post<{ audit: WebsiteAudit }>("/website-audits", body),
  get: (id: string) => api.get<{ audit: WebsiteAudit }>(`/website-audits/${id}`),
  complete: (id: string, body: {
    status: "completed" | "failed"
    score?: number | null
    cms_detected?: string | null
    ssl_detected?: boolean | null
    mobile_friendly?: boolean | null
    page_speed_score?: number | null
    meta_title?: string | null
    meta_description?: string | null
    has_analytics?: boolean | null
    has_schema?: boolean | null
    issues?: Array<{ type: string; severity: string; message: string }>
    recommendations?: Array<{ title: string; description: string }>
  }) =>
    api.patch<{ audit: WebsiteAudit }>(`/website-audits/${id}`, body),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/website-audits/${id}`),
}

// Outreach Emails
export const outreachService = {
  list: () => api.get<{ emails: OutreachEmail[] }>("/outreach-emails"),
  create: (body: { lead_id: string; subject: string; body: string; channel?: "email" | "whatsapp" | "sms" }) =>
    api.post<{ email: OutreachEmail }>("/outreach-emails", body),
  get: (id: string) => api.get<{ email: OutreachEmail }>(`/outreach-emails/${id}`),
  markSent: (id: string) =>
    api.patch<{ email: OutreachEmail }>(`/outreach-emails/${id}`, {}),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/outreach-emails/${id}`),
}

// SMS Messages
export const smsService = {
  list: () => api.get<{ messages: SmsMessage[] }>("/sms-messages"),
  create: (body: { lead_id: string; phone: string; message: string }) =>
    api.post<{ message: SmsMessage }>("/sms-messages", body),
  get: (id: string) => api.get<{ message: SmsMessage }>(`/sms-messages/${id}`),
  markSent: (id: string) =>
    api.patch<{ message: SmsMessage }>(`/sms-messages/${id}`, {}),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/sms-messages/${id}`),
}

// Scheduled Discovery Jobs
export const scheduledJobService = {
  list: () => api.get<{ jobs: ScheduledDiscoveryJob[] }>("/scheduled-jobs"),
  create: (body: {
    name: string
    country?: string
    region?: string | null
    city?: string | null
    category?: string | null
    cron_expression?: string
  }) => api.post<{ job: ScheduledDiscoveryJob }>("/scheduled-jobs", body),
  get: (id: string) => api.get<{ job: ScheduledDiscoveryJob }>(`/scheduled-jobs/${id}`),
  update: (id: string, body: {
    name?: string
    region?: string | null
    city?: string | null
    category?: string | null
    cron_expression?: string
    is_active?: boolean
  }) => api.patch<{ job: ScheduledDiscoveryJob }>(`/scheduled-jobs/${id}`, body),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/scheduled-jobs/${id}`),
  run: () => api.post<{ results: Array<{ jobId: string; found: number; error?: string }> }>("/scheduled-jobs/run", {}),
}

// Proposal Templates
export const proposalService = {
  list: () => api.get<{ templates: ProposalTemplate[] }>("/proposals"),
  create: (body: {
    name: string
    title?: string
    price_tier?: "starter" | "growth" | "enterprise"
    price_amount?: number
    currency?: string
    timeline_days?: number
    includes_seo?: boolean
    includes_hosting?: boolean
    includes_maintenance?: boolean
    content_blocks?: Array<{ type: string; title: string; content: string }>
    is_default?: boolean
  }) => api.post<{ template: ProposalTemplate }>("/proposals", body),
  get: (id: string) => api.get<{ template: ProposalTemplate }>(`/proposals/${id}`),
  update: (id: string, body: Partial<{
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
  }>) => api.patch<{ template: ProposalTemplate }>(`/proposals/${id}`, body),
  delete: (id: string) => api.delete<{ deleted: boolean }>(`/proposals/${id}`),
}

// Lead conversion score
export const leadConversionService = {
  calculate: (leadId: string) =>
    api.post<{ lead: Lead }>(`/leads/${leadId}/conversion-score`, {}),
}
