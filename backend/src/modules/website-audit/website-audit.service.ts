import { getSupabaseAdmin } from "@/lib/supabase"
import type { WebsiteAudit } from "@/types"

export interface WebsiteAuditInput {
  business_id: string
  lead_id?: string | null
  url: string
}

export interface WebsiteAuditResult {
  audit: WebsiteAudit
}

export async function createWebsiteAudit(
  userId: string,
  input: WebsiteAuditInput,
): Promise<WebsiteAudit> {
  const admin = getSupabaseAdmin()

  const { data: created, error } = await admin
    .from("website_audits")
    .insert({
      business_id: input.business_id,
      lead_id: input.lead_id || null,
      user_id: userId,
      url: input.url,
      status: "pending",
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create website audit")
  }

  return created as WebsiteAudit
}

export async function getWebsiteAuditById(
  auditId: string,
  userId: string,
): Promise<WebsiteAudit | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("website_audits")
    .select("*")
    .eq("id", auditId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as WebsiteAudit
}

export async function listWebsiteAudits(userId: string): Promise<WebsiteAudit[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("website_audits")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as WebsiteAudit[]
}

export async function completeWebsiteAudit(
  auditId: string,
  userId: string,
  result: {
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
  },
): Promise<WebsiteAudit | null> {
  const admin = getSupabaseAdmin()

  const { data: updated, error } = await admin
    .from("website_audits")
    .update({
      status: result.status,
      score: result.score ?? null,
      cms_detected: result.cms_detected ?? null,
      ssl_detected: result.ssl_detected ?? null,
      mobile_friendly: result.mobile_friendly ?? null,
      page_speed_score: result.page_speed_score ?? null,
      meta_title: result.meta_title ?? null,
      meta_description: result.meta_description ?? null,
      has_analytics: result.has_analytics ?? null,
      has_schema: result.has_schema ?? null,
      issues: result.issues || [],
      recommendations: result.recommendations || [],
      audited_at: new Date().toISOString(),
    })
    .eq("id", auditId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as WebsiteAudit
}

export async function deleteWebsiteAudit(
  auditId: string,
  userId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from("website_audits")
    .delete()
    .eq("id", auditId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}
