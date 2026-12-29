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
  Profile,
  SearchFilters,
  WebsiteStatus,
} from "@/types"

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1"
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
