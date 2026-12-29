import { getSupabaseAdmin } from "@/lib/supabase"
import { calculateOpportunityScore } from "@/modules/businesses/opportunity-scoring.service"
import { verifyBusinessWebsite } from "@/modules/businesses/website-detector.service"
import type { Business, WebsiteStatus } from "@/types"

export interface ListBusinessesParams {
  country?: string
  region?: string
  city?: string
  category?: string
  name?: string
  website_status?: WebsiteStatus
  discovery_source?: string
  sort_by?: "created_at" | "opportunity_score" | "name" | "last_verified_at"
  sort_order?: "asc" | "desc"
  page: number
  limit: number
}

export async function listBusinesses(params: ListBusinessesParams) {
  const admin = getSupabaseAdmin()
  const offset = (params.page - 1) * params.limit
  const sortBy = params.sort_by || "created_at"
  const ascending = params.sort_order === "asc"

  let query = admin
    .from("businesses")
    .select("*", { count: "exact" })
    .order(sortBy, { ascending, nullsFirst: false })

  if (params.country) query = query.eq("country", params.country)
  if (params.region) query = query.ilike("region", `%${params.region}%`)
  if (params.city) query = query.ilike("city", `%${params.city}%`)
  if (params.category) query = query.ilike("category", `%${params.category}%`)
  if (params.name) query = query.ilike("name", `%${params.name}%`)
  if (params.website_status) query = query.eq("website_status", params.website_status)
  if (params.discovery_source) {
    query = query.eq("discovery_source", params.discovery_source)
  }

  query = query.range(offset, offset + params.limit - 1)

  const { data, count, error } = await query
  if (error) {
    throw new Error(error.message)
  }

  const total = count || 0
  return {
    businesses: (data || []) as Business[],
    total,
    page: params.page,
    limit: params.limit,
    total_pages: Math.max(1, Math.ceil(total / params.limit)),
  }
}

export async function getBusinessById(id: string, userId?: string) {
  const admin = getSupabaseAdmin()

  const { data: business, error } = await admin
    .from("businesses")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!business) return null

  let existingLead = null
  if (userId) {
    const { data: lead } = await admin
      .from("leads")
      .select("*")
      .eq("user_id", userId)
      .eq("business_id", id)
      .maybeSingle()
    existingLead = lead
  }

  const typedBusiness = business as Business
  const breakdown =
    typedBusiness.opportunity_breakdown ||
    calculateOpportunityScore({
      website_status: typedBusiness.website_status,
      website: typedBusiness.website,
      phone: typedBusiness.phone,
      email: typedBusiness.email,
      address: typedBusiness.address,
      description: typedBusiness.description,
      category: typedBusiness.category,
      rating: typedBusiness.rating,
      user_rating_count: typedBusiness.user_rating_count,
      business_status: typedBusiness.business_status,
      social_links: typedBusiness.social_links,
    })

  return {
    business: {
      ...typedBusiness,
      opportunity_score: typedBusiness.opportunity_score ?? breakdown.score,
      opportunity_breakdown: breakdown,
    },
    saved_lead: existingLead,
  }
}

export async function verifyAndUpdateBusinessWebsite(
  id: string,
  userId?: string,
): Promise<Business | null> {
  const admin = getSupabaseAdmin()
  const { data: business, error } = await admin
    .from("businesses")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!business) return null

  const typed = business as Business
  const detection = await verifyBusinessWebsite(typed.website, {
    confirmNoWebsiteIfEmpty: true,
  })

  const breakdown = calculateOpportunityScore({
    website_status: detection.status,
    website: detection.normalizedUrl,
    phone: typed.phone,
    email: typed.email,
    address: typed.address,
    description: typed.description,
    category: typed.category,
    rating: typed.rating,
    user_rating_count: typed.user_rating_count,
    business_status: typed.business_status,
    social_links: { ...(typed.social_links || {}), ...detection.socialLinks },
  })

  const { data: updated, error: updateError } = await admin
    .from("businesses")
    .update({
      website_status: detection.status,
      website: detection.normalizedUrl,
      social_links: { ...(typed.social_links || {}), ...detection.socialLinks },
      website_check_details: detection.details,
      opportunity_score: breakdown.score,
      opportunity_breakdown: breakdown,
      last_verified_at: detection.details.checkedAt,
    })
    .eq("id", id)
    .select()
    .single()

  if (updateError || !updated) {
    throw new Error(updateError?.message || "Failed to verify website")
  }

  // Sync linked user lead if present
  if (userId) {
    const { data: lead } = await admin
      .from("leads")
      .select("id")
      .eq("user_id", userId)
      .eq("business_id", id)
      .maybeSingle()

    if (lead) {
      await admin
        .from("leads")
        .update({
          website_status: detection.status,
          website: detection.normalizedUrl,
          opportunity_score: breakdown.score,
          opportunity_breakdown: breakdown,
        })
        .eq("id", lead.id)
        .eq("user_id", userId)

      await admin.from("lead_activities").insert({
        lead_id: lead.id,
        user_id: userId,
        activity_type: "website_verification",
        description: `Website verification completed: ${detection.status.replace(/_/g, " ")} (${detection.details.reason})`,
        metadata: { ...detection.details },
      })
    }
  }

  return updated as Business
}

export async function updateBusinessWebsiteStatusManually(
  id: string,
  websiteStatus: WebsiteStatus,
  websiteUrl?: string,
  userId?: string,
): Promise<Business | null> {
  const admin = getSupabaseAdmin()
  const { data: business, error } = await admin
    .from("businesses")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!business) return null

  const typed = business as Business
  const nextWebsite =
    websiteUrl !== undefined ? websiteUrl.trim() || null : typed.website

  const breakdown = calculateOpportunityScore({
    website_status: websiteStatus,
    website: nextWebsite,
    phone: typed.phone,
    email: typed.email,
    address: typed.address,
    description: typed.description,
    category: typed.category,
    rating: typed.rating,
    user_rating_count: typed.user_rating_count,
    business_status: typed.business_status,
    social_links: typed.social_links,
  })

  const now = new Date().toISOString()

  const { data: updated, error: updateError } = await admin
    .from("businesses")
    .update({
      website_status: websiteStatus,
      website: nextWebsite,
      opportunity_score: breakdown.score,
      opportunity_breakdown: breakdown,
      last_verified_at: now,
      website_check_details: {
        url: nextWebsite,
        isSocialOnly: false,
        httpStatus: null,
        reachable: websiteStatus === "website_found",
        reason: `Manually updated to ${websiteStatus.replace(/_/g, " ")}.`,
        checkedAt: now,
      },
    })
    .eq("id", id)
    .select()
    .single()

  if (updateError || !updated) {
    throw new Error(updateError?.message || "Failed to update website status")
  }

  if (userId) {
    const { data: lead } = await admin
      .from("leads")
      .select("id")
      .eq("user_id", userId)
      .eq("business_id", id)
      .maybeSingle()

    if (lead) {
      await admin
        .from("leads")
        .update({
          website_status: websiteStatus,
          website: nextWebsite,
          opportunity_score: breakdown.score,
          opportunity_breakdown: breakdown,
        })
        .eq("id", lead.id)
        .eq("user_id", userId)

      await admin.from("lead_activities").insert({
        lead_id: lead.id,
        user_id: userId,
        activity_type: "website_verification",
        description: `Website status manually updated to ${websiteStatus.replace(/_/g, " ")}`,
        metadata: { website_status: websiteStatus, website: nextWebsite },
      })
    }
  }

  return updated as Business
}
