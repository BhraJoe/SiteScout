import { getSupabaseAdmin } from "@/lib/supabase"
import { calculateOpportunityScore } from "@/modules/businesses/opportunity-scoring.service"
import type { Lead, LeadActivity, LeadNote, LeadStatus, WebsiteStatus } from "@/types"

export interface ListLeadsParams {
  userId: string
  status?: LeadStatus
  website_status?: WebsiteStatus
  category?: string
  region?: string
  search?: string
  sort_by?: "created_at" | "opportunity_score" | "name" | "follow_up_date" | "last_contacted_at"
  sort_order?: "asc" | "desc"
  page: number
  limit: number
}

export async function listLeads(params: ListLeadsParams) {
  const admin = getSupabaseAdmin()
  const offset = (params.page - 1) * params.limit
  const sortBy = params.sort_by || "created_at"
  const ascending = params.sort_order === "asc"

  let query = admin
    .from("leads")
    .select("*", { count: "exact" })
    .eq("user_id", params.userId)
    .order(sortBy, { ascending, nullsFirst: false })

  if (params.status) query = query.eq("status", params.status)
  if (params.website_status) query = query.eq("website_status", params.website_status)
  if (params.category) query = query.ilike("category", `%${params.category}%`)
  if (params.region) query = query.ilike("region", `%${params.region}%`)
  if (params.search) {
    const term = params.search.replace(/[,%()]/g, " ").trim()
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,city.ilike.%${term}%,category.ilike.%${term}%,phone.ilike.%${term}%`,
      )
    }
  }

  query = query.range(offset, offset + params.limit - 1)

  const { data, count, error } = await query
  if (error) throw new Error(error.message)

  const total = count || 0
  return {
    leads: (data || []) as Lead[],
    total,
    page: params.page,
    limit: params.limit,
    total_pages: Math.max(1, Math.ceil(total / params.limit)),
  }
}

export async function getLeadDetails(userId: string, leadId: string) {
  const admin = getSupabaseAdmin()

  const { data: lead, error } = await admin
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!lead) return null

  const [{ data: notes }, { data: activities }] = await Promise.all([
    admin
      .from("lead_notes")
      .select("*")
      .eq("lead_id", leadId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    admin
      .from("lead_activities")
      .select("*")
      .eq("lead_id", leadId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ])

  const typedLead = lead as Lead
  const breakdown =
    typedLead.opportunity_breakdown ||
    calculateOpportunityScore({
      website_status: typedLead.website_status,
      website: typedLead.website,
      phone: typedLead.phone,
      email: typedLead.email,
      address: typedLead.address,
      description: typedLead.description,
      category: typedLead.category,
      social_links: typedLead.social_links,
    })

  return {
    lead: {
      ...typedLead,
      opportunity_score: typedLead.opportunity_score ?? breakdown.score,
      opportunity_breakdown: breakdown,
    },
    notes: (notes || []) as LeadNote[],
    activities: (activities || []) as LeadActivity[],
  }
}

export interface CreateLeadInput {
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
  follow_up_date?: string | null
  opportunity_score?: number | null
}

export class DuplicateLeadError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "DuplicateLeadError"
  }
}

export async function createLead(
  userId: string,
  input: CreateLeadInput,
): Promise<Lead> {
  const admin = getSupabaseAdmin()

  // 1. Check duplicate by business_id
  if (input.business_id) {
    const { data: existingByBusiness } = await admin
      .from("leads")
      .select("id")
      .eq("user_id", userId)
      .eq("business_id", input.business_id)
      .maybeSingle()

    if (existingByBusiness) {
      throw new DuplicateLeadError("This business is already saved in your leads.")
    }
  }

  // 2. Check duplicate by name + city + region (case-insensitive)
  const { data: existingByName } = await admin
    .from("leads")
    .select("id")
    .eq("user_id", userId)
    .ilike("name", input.name.trim())
    .ilike("city", input.city.trim())
    .ilike("region", input.region.trim())
    .maybeSingle()

  if (existingByName) {
    throw new DuplicateLeadError(
      `A lead for "${input.name}" in ${input.city}, ${input.region} already exists.`,
    )
  }

  // Pull business enrichment if business_id is provided
  let businessMetadata: Partial<CreateLeadInput> & {
    rating?: number | null
    user_rating_count?: number | null
    business_status?: string | null
    social_links?: Record<string, string> | null
    date_discovered?: string
  } = {}

  if (input.business_id) {
    const { data: business } = await admin
      .from("businesses")
      .select("*")
      .eq("id", input.business_id)
      .maybeSingle()

    if (business) {
      businessMetadata = {
        rating: business.rating,
        user_rating_count: business.user_rating_count,
        business_status: business.business_status,
        social_links: business.social_links,
        date_discovered: business.created_at,
      }
    }
  }

  const breakdown = calculateOpportunityScore({
    website_status: input.website_status,
    website: input.website,
    phone: input.phone,
    email: input.email,
    address: input.address,
    description: input.description,
    category: input.category,
    rating: businessMetadata.rating,
    user_rating_count: businessMetadata.user_rating_count,
    business_status: businessMetadata.business_status,
    social_links: businessMetadata.social_links,
  })

  const { data: created, error } = await admin
    .from("leads")
    .insert({
      user_id: userId,
      business_id: input.business_id || null,
      name: input.name,
      category: input.category,
      country: input.country || "Ghana",
      region: input.region,
      city: input.city,
      address: input.address || null,
      phone: input.phone || null,
      email: input.email || null,
      website: input.website || null,
      website_status: input.website_status,
      discovery_source: input.discovery_source,
      description: input.description || null,
      notes: input.notes || null,
      status: input.status,
      date_discovered: businessMetadata.date_discovered || new Date().toISOString(),
      follow_up_date: input.follow_up_date || null,
      opportunity_score: input.opportunity_score ?? breakdown.score,
      opportunity_breakdown: breakdown,
      social_links: businessMetadata.social_links || {},
    })
    .select()
    .single()

  if (error || !created) {
    if (error?.code === "23505") {
      throw new DuplicateLeadError("Lead already exists in your pipeline.")
    }
    throw new Error(error?.message || "Failed to create lead")
  }

  // Record discovery + lead creation activity
  const activitiesToInsert = [
    ...(input.business_id
      ? [
          {
            lead_id: created.id,
            user_id: userId,
            activity_type: "discovery",
            description: `Discovered via ${input.discovery_source}`,
            created_at: businessMetadata.date_discovered || created.created_at,
          },
        ]
      : []),
    {
      lead_id: created.id,
      user_id: userId,
      activity_type: "lead_created",
      description: `Lead saved with status "${input.status.replace(/_/g, " ")}"`,
    },
  ]

  await admin.from("lead_activities").insert(activitiesToInsert)

  if (input.notes && input.notes.trim()) {
    await admin.from("lead_notes").insert({
      lead_id: created.id,
      user_id: userId,
      content: input.notes.trim(),
    })
  }

  return created as Lead
}

export async function updateLead(
  userId: string,
  leadId: string,
  updates: Partial<CreateLeadInput>,
): Promise<Lead | null> {
  const admin = getSupabaseAdmin()

  const { data: existing, error: fetchError } = await admin
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (fetchError) throw new Error(fetchError.message)
  if (!existing) return null

  const typed = existing as Lead
  const nextWebsiteStatus = updates.website_status ?? typed.website_status
  const nextWebsite = updates.website !== undefined ? updates.website || null : typed.website
  const nextPhone = updates.phone !== undefined ? updates.phone || null : typed.phone
  const nextEmail = updates.email !== undefined ? updates.email || null : typed.email
  const nextAddress = updates.address !== undefined ? updates.address || null : typed.address
  const nextDescription =
    updates.description !== undefined ? updates.description || null : typed.description
  const nextCategory = updates.category ?? typed.category

  const breakdown = calculateOpportunityScore({
    website_status: nextWebsiteStatus,
    website: nextWebsite,
    phone: nextPhone,
    email: nextEmail,
    address: nextAddress,
    description: nextDescription,
    category: nextCategory,
    social_links: typed.social_links,
  })

  const payload: Record<string, unknown> = {
    ...updates,
    email: updates.email === "" ? null : updates.email,
    website: updates.website === "" ? null : updates.website,
    opportunity_score: breakdown.score,
    opportunity_breakdown: breakdown,
  }

  if (updates.status === "contacted" && typed.status !== "contacted") {
    payload.last_contacted_at = new Date().toISOString()
  }

  const { data: updated, error: updateError } = await admin
    .from("leads")
    .update(payload)
    .eq("id", leadId)
    .eq("user_id", userId)
    .select()
    .single()

  if (updateError || !updated) {
    throw new Error(updateError?.message || "Failed to update lead")
  }

  if (updates.status && updates.status !== typed.status) {
    await admin.from("lead_activities").insert({
      lead_id: leadId,
      user_id: userId,
      activity_type: "status_change",
      description: `Status changed from "${typed.status.replace(/_/g, " ")}" to "${updates.status.replace(/_/g, " ")}"`,
      metadata: { from: typed.status, to: updates.status },
    })
  } else {
    await admin.from("lead_activities").insert({
      lead_id: leadId,
      user_id: userId,
      activity_type: "lead_updated",
      description: "Lead details updated",
    })
  }

  return updated as Lead
}

export async function updateLeadStatus(
  userId: string,
  leadId: string,
  status: LeadStatus,
): Promise<Lead | null> {
  return updateLead(userId, leadId, { status })
}

export async function deleteLead(userId: string, leadId: string): Promise<boolean> {
  const admin = getSupabaseAdmin()

  const { data: existing } = await admin
    .from("leads")
    .select("id")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!existing) return false

  const { error } = await admin
    .from("leads")
    .delete()
    .eq("id", leadId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}

export async function addLeadNote(
  userId: string,
  leadId: string,
  content: string,
): Promise<LeadNote | null> {
  const admin = getSupabaseAdmin()

  const { data: lead } = await admin
    .from("leads")
    .select("id")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!lead) return null

  const { data: note, error } = await admin
    .from("lead_notes")
    .insert({ lead_id: leadId, user_id: userId, content })
    .select()
    .single()

  if (error || !note) throw new Error(error?.message || "Failed to add note")

  await admin.from("lead_activities").insert({
    lead_id: leadId,
    user_id: userId,
    activity_type: "note_added",
    description: content.length > 140 ? `${content.slice(0, 140)}...` : content,
  })

  return note as LeadNote
}

export async function recordContactAttempt(
  userId: string,
  leadId: string,
  channel: string,
  notes?: string,
): Promise<LeadActivity | null> {
  const admin = getSupabaseAdmin()

  const { data: lead } = await admin
    .from("leads")
    .select("id, status")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!lead) return null

  const nextStatus =
    lead.status === "new" || lead.status === "not_contacted"
      ? "contacted"
      : lead.status

  await admin
    .from("leads")
    .update({
      status: nextStatus,
      last_contacted_at: new Date().toISOString(),
    })
    .eq("id", leadId)
    .eq("user_id", userId)

  const description = notes
    ? `Contact attempt via ${channel}: ${notes}`
    : `Contact attempt recorded via ${channel}`

  const { data: activity, error } = await admin
    .from("lead_activities")
    .insert({
      lead_id: leadId,
      user_id: userId,
      activity_type: "contact_attempt",
      description,
      metadata: { channel, notes: notes || null },
    })
    .select()
    .single()

  if (error || !activity) throw new Error(error?.message || "Failed to log contact")
  return activity as LeadActivity
}

export async function recordFollowUp(
  userId: string,
  leadId: string,
  followUpDate?: string,
  notes?: string,
): Promise<LeadActivity | null> {
  const admin = getSupabaseAdmin()

  const { data: lead } = await admin
    .from("leads")
    .select("id")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!lead) return null

  const updateFields: Record<string, unknown> = {}
  if (followUpDate) {
    updateFields.follow_up_date = followUpDate
    updateFields.status = "follow_up_required"
  }

  if (Object.keys(updateFields).length > 0) {
    await admin
      .from("leads")
      .update(updateFields)
      .eq("id", leadId)
      .eq("user_id", userId)
  }

  const description = followUpDate
    ? `Follow-up scheduled for ${new Date(followUpDate).toLocaleDateString("en-GB")}${notes ? `: ${notes}` : ""}`
    : notes || "Follow-up logged"

  const { data: activity, error } = await admin
    .from("lead_activities")
    .insert({
      lead_id: leadId,
      user_id: userId,
      activity_type: "follow_up",
      description,
      metadata: { follow_up_date: followUpDate || null, notes: notes || null },
    })
    .select()
    .single()

  if (error || !activity) throw new Error(error?.message || "Failed to log follow-up")
  return activity as LeadActivity
}

export function buildLeadsCsv(leads: Array<Record<string, unknown>>): string {
  const headers = [
    "Business Name",
    "Category",
    "Country",
    "Region",
    "City",
    "Address",
    "Phone",
    "Email",
    "Website",
    "Website Status",
    "Discovery Source",
    "Lead Status",
    "Opportunity Score",
    "Date Discovered",
  ]

  const escapeCsvCell = (value: unknown): string => {
    const str = String(value ?? "")
    // Neutralize potential spreadsheet formula injection
    const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
    if (safe.includes(",") || safe.includes('"') || safe.includes("\n") || safe.includes("\r")) {
      return `"${safe.replace(/"/g, '""')}"`
    }
    return safe
  }

  const rows = leads.map((lead) =>
    [
      lead.name,
      lead.category,
      lead.country,
      lead.region,
      lead.city,
      lead.address || "",
      lead.phone || "",
      lead.email || "",
      lead.website || "",
      lead.website_status,
      lead.discovery_source,
      lead.status,
      lead.opportunity_score ?? "",
      lead.date_discovered || "",
    ]
      .map(escapeCsvCell)
      .join(","),
  )

  return [headers.join(","), ...rows].join("\n")
}
