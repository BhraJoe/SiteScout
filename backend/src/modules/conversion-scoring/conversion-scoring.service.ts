import { getSupabaseAdmin } from "@/lib/supabase"
import type { Lead } from "@/types"

export interface ConversionScoreInput {
  website_status: string
  website?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  description?: string | null
  category?: string | null
  status?: string | null
  last_contacted_at?: string | null
  follow_up_date?: string | null
  social_links?: Record<string, string> | null
  rating?: number | null
  user_rating_count?: number | null
}

export interface ConversionScoreResult {
  score: number
  factors: {
    website_gap: number
    contact_readiness: number
    engagement_stage: number
    follow_up_readiness: number
    business_signal: number
  }
  explanation: string
}

const WEBSITE_GAP_SCORES: Record<string, number> = {
  no_website: 30,
  website_unavailable: 25,
  needs_verification: 15,
  website_found: 5,
}

const STATUS_SCORES: Record<string, number> = {
  new: 10,
  not_contacted: 15,
  contacted: 25,
  interested: 35,
  follow_up_required: 30,
  not_interested: 0,
  converted: 40,
  lost: 0,
}

export function calculateConversionScore(
  input: ConversionScoreInput,
): ConversionScoreResult {
  // 1. Website gap (0-30): businesses without a website are easier to convert
  const websiteGap = WEBSITE_GAP_SCORES[input.website_status] ?? 10

  // 2. Contact readiness (0-20): having phone/email makes outreach easier
  let contactReadiness = 0
  if (input.phone && input.phone.trim()) contactReadiness += 10
  if (input.email && input.email.trim()) contactReadiness += 10

  // 3. Engagement stage (0-25): current pipeline status
  const engagementStage = STATUS_SCORES[input.status ?? "new"] ?? 10

  // 4. Follow-up readiness (0-15): has a follow-up scheduled
  let followUpReadiness = 0
  if (input.follow_up_date && input.follow_up_date.trim()) followUpReadiness += 10
  if (input.last_contacted_at && input.last_contacted_at.trim()) followUpReadiness += 5

  // 5. Business signal (0-10): rating, reviews, description presence
  let businessSignal = 0
  if (typeof input.user_rating_count === "number" && input.user_rating_count > 0) {
    businessSignal += 4
  }
  if (typeof input.rating === "number" && input.rating >= 3.5) {
    businessSignal += 3
  }
  if (input.description && input.description.trim()) {
    businessSignal += 3
  }

  const totalScore = Math.min(
    100,
    Math.max(0, websiteGap + contactReadiness + engagementStage + followUpReadiness + businessSignal),
  )

  const factors = {
    website_gap: websiteGap,
    contact_readiness: contactReadiness,
    engagement_stage: engagementStage,
    follow_up_readiness: followUpReadiness,
    business_signal: businessSignal,
  }

  const reasons: string[] = []
  if (input.website_status === "no_website") {
    reasons.push("no standalone website — strong conversion opportunity")
  } else if (input.website_status === "website_unavailable") {
    reasons.push("listed website is unreachable")
  }
  if (input.phone || input.email) {
    reasons.push("direct contact details available")
  }
  if (input.status === "interested" || input.status === "converted") {
    reasons.push("high engagement stage")
  }
  if (input.follow_up_date) {
    reasons.push("follow-up scheduled")
  }

  return {
    score: totalScore,
    factors,
    explanation: `Conversion score ${totalScore}/100: ${reasons.join("; ") || "standard prospect"}. Predicts likelihood of converting to a website project client.`,
  }
}

export async function updateLeadConversionScore(
  userId: string,
  leadId: string,
): Promise<Lead | null> {
  const admin = getSupabaseAdmin()

  const { data: lead } = await admin
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!lead) return null

  const result = calculateConversionScore({
    website_status: lead.website_status,
    website: lead.website,
    phone: lead.phone,
    email: lead.email,
    address: lead.address,
    description: lead.description,
    category: lead.category,
    status: lead.status,
    last_contacted_at: lead.last_contacted_at,
    follow_up_date: lead.follow_up_date,
    social_links: lead.social_links,
    rating: lead.rating as number | undefined,
    user_rating_count: lead.user_rating_count as number | undefined,
  })

  const { data: updated, error } = await admin
    .from("leads")
    .update({ conversion_score: result.score })
    .eq("id", leadId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as Lead
}
