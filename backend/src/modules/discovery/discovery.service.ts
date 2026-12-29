import { getSupabaseAdmin } from "@/lib/supabase"
import { integrationRegistry } from "@/modules/integrations/integration-registry"
import { classifyInitialWebsiteUrl, verifyBusinessWebsite } from "@/modules/businesses/website-detector.service"
import { calculateOpportunityScore } from "@/modules/businesses/opportunity-scoring.service"
import type { Business, WebsiteStatus } from "@/types"

export interface DiscoverParams {
  userId: string
  country: string
  region?: string
  city?: string
  category?: string
  name?: string
  website_status?: WebsiteStatus
  discovery_source?: string
  page_token?: string
  limit: number
  verify_websites?: boolean
}

export interface DiscoverResult {
  businesses: Business[]
  total: number
  source: string
  next_page_token?: string
  errors?: string[]
}

export async function discoverBusinesses(
  params: DiscoverParams,
): Promise<DiscoverResult> {
  const adapter = params.discovery_source
    ? integrationRegistry.getAdapter(params.discovery_source)
    : integrationRegistry.getDefaultAvailableAdapter()

  if (!adapter) {
    if (params.discovery_source) {
      throw new Error(
        `Unknown discovery source "${params.discovery_source}".`,
      )
    }
    throw new Error(
      "No business discovery integration is currently configured. Add GOOGLE_PLACES_API_KEY in backend/.env to enable live discovery.",
    )
  }

  if (!adapter.isAvailable()) {
    throw new Error(adapter.getStatus().message)
  }

  const adapterResult = await adapter.search({
    country: params.country || "Ghana",
    region: params.region,
    city: params.city,
    category: params.category,
    name: params.name,
    pageToken: params.page_token,
    limit: params.limit,
  })

  const admin = getSupabaseAdmin()
  const savedBusinesses: Business[] = []
  const upsertErrors: string[] = []

  for (const rawBusiness of adapterResult.results.slice(0, params.limit)) {
    const detection =
      params.verify_websites && rawBusiness.website
        ? await verifyBusinessWebsite(rawBusiness.website)
        : classifyInitialWebsiteUrl(rawBusiness.website)

    const scoreBreakdown = calculateOpportunityScore({
      website_status: detection.status,
      website: detection.normalizedUrl,
      phone: rawBusiness.phone,
      email: rawBusiness.email,
      address: rawBusiness.address,
      description: rawBusiness.description,
      category: rawBusiness.category,
      rating: rawBusiness.rating,
      user_rating_count: rawBusiness.user_rating_count,
      business_status: rawBusiness.business_status,
      social_links: detection.socialLinks,
    })

    const upsertPayload = {
      name: rawBusiness.name,
      category: rawBusiness.category,
      country: rawBusiness.country,
      region: rawBusiness.region,
      city: rawBusiness.city,
      address: rawBusiness.address || null,
      phone: rawBusiness.phone || null,
      email: rawBusiness.email || null,
      website: detection.normalizedUrl,
      website_status: detection.status,
      discovery_source: rawBusiness.discovery_source,
      description: rawBusiness.description || null,
      place_id: rawBusiness.place_id || null,
      external_id: rawBusiness.external_id,
      latitude: rawBusiness.latitude ?? null,
      longitude: rawBusiness.longitude ?? null,
      rating: rawBusiness.rating ?? null,
      user_rating_count: rawBusiness.user_rating_count ?? null,
      business_status: rawBusiness.business_status ?? null,
      social_links: detection.socialLinks,
      opportunity_score: scoreBreakdown.score,
      opportunity_breakdown: scoreBreakdown,
      website_check_details: detection.details,
      last_verified_at:
        detection.status === "needs_verification"
          ? null
          : detection.details.checkedAt,
    }

    const { data: upserted, error: upsertError } = await admin
      .from("businesses")
      .upsert(upsertPayload, { onConflict: "external_id,discovery_source" })
      .select()
      .single()

    if (upsertError || !upserted) {
      upsertErrors.push(upsertError?.message || "Upsert returned no data")
      continue
    }

    savedBusinesses.push(upserted as Business)
  }

  const filtered = params.website_status
    ? savedBusinesses.filter((b) => b.website_status === params.website_status)
    : savedBusinesses

  await admin.from("searches").insert({
    user_id: params.userId,
    country: params.country || "Ghana",
    region: params.region || null,
    city: params.city || null,
    category: params.category || null,
    name: params.name || null,
    website_status: params.website_status || null,
    discovery_source: adapter.name,
    results_count: filtered.length,
  })

  return {
    businesses: filtered,
    total: filtered.length,
    source: adapterResult.source,
    next_page_token: adapterResult.nextPageToken,
    ...(upsertErrors.length > 0 ? { errors: upsertErrors } : {}),
  }
}
