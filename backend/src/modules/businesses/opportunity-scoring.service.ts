import { CATEGORY_ONLINE_NEED_WEIGHTS } from "@/config/constants"
import type { OpportunityScoreBreakdown, WebsiteStatus } from "@/types"

export interface OpportunityScoringInput {
  website_status: WebsiteStatus
  website?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  description?: string | null
  category?: string | null
  rating?: number | null
  user_rating_count?: number | null
  business_status?: string | null
  social_links?: Record<string, string> | null
}

/**
 * Computes a deterministic 0-100 opportunity score indicating how strong a digital
 * presence gap & contactability profile a business has.
 * Note: A high score reflects missing/unverified website signals and contactability;
 * it does not assert that the business intends to purchase website services.
 */
export function calculateOpportunityScore(
  input: OpportunityScoringInput,
): OpportunityScoreBreakdown {
  // 1. Website availability (0 - 35 pts)
  let websiteAvailability = 5
  switch (input.website_status) {
    case "no_website":
      websiteAvailability = 35
      break
    case "website_unavailable":
      websiteAvailability = 32
      break
    case "needs_verification":
      websiteAvailability = input.website ? 18 : 26
      break
    case "website_found":
      websiteAvailability = 5
      break
  }

  // 2. Available contact information (0 - 20 pts)
  let contactInformation = 0
  if (input.phone && input.phone.trim()) contactInformation += 10
  if (input.email && input.email.trim()) contactInformation += 5
  if (input.address && input.address.trim()) contactInformation += 5

  // 3. Business activity evidence (0 - 20 pts)
  let businessActivity = 0
  if (input.business_status === "OPERATIONAL") {
    businessActivity += 6
  } else if (!input.business_status) {
    businessActivity += 3
  }
  if (typeof input.user_rating_count === "number") {
    if (input.user_rating_count >= 50) businessActivity += 8
    else if (input.user_rating_count >= 10) businessActivity += 6
    else if (input.user_rating_count >= 1) businessActivity += 3
  }
  if (typeof input.rating === "number" && input.rating >= 3.5) {
    businessActivity += 3
  }
  if (input.description && input.description.trim()) {
    businessActivity += 3
  }
  businessActivity = Math.min(20, businessActivity)

  // 4. Social media presence (0 - 10 pts)
  const socialCount = input.social_links ? Object.keys(input.social_links).length : 0
  let socialMediaPresence = 0
  if (socialCount > 0 && input.website_status !== "website_found") {
    socialMediaPresence = 10
  } else if (socialCount > 0) {
    socialMediaPresence = 5
  }

  // 5. Category need for online presence (0 - 15 pts)
  const categoryKey = input.category || ""
  const matchedCategory = Object.keys(CATEGORY_ONLINE_NEED_WEIGHTS).find(
    (key) => key.toLowerCase() === categoryKey.toLowerCase(),
  )
  const onlinePresenceNeed = matchedCategory
    ? CATEGORY_ONLINE_NEED_WEIGHTS[matchedCategory]
    : 10

  const totalScore = Math.min(
    100,
    Math.max(
      0,
      websiteAvailability +
        contactInformation +
        businessActivity +
        socialMediaPresence +
        onlinePresenceNeed,
    ),
  )

  const reasons: string[] = []
  if (input.website_status === "no_website") {
    reasons.push("no standalone website is listed")
  } else if (input.website_status === "website_unavailable") {
    reasons.push("the listed website could not be reached")
  } else if (input.website_status === "needs_verification") {
    reasons.push("website status still requires verification")
  } else {
    reasons.push("an active website was found")
  }

  if (input.phone || input.email) {
    reasons.push("direct contact details are available")
  } else {
    reasons.push("direct contact info is limited")
  }

  if (socialCount > 0 && input.website_status !== "website_found") {
    reasons.push("relies on social media without a dedicated website")
  }

  if (typeof input.user_rating_count === "number" && input.user_rating_count > 0) {
    reasons.push(`${input.user_rating_count} public reviews indicate active operations`)
  }

  return {
    score: totalScore,
    factors: {
      website_availability: websiteAvailability,
      contact_information: contactInformation,
      business_activity: businessActivity,
      social_media_presence: socialMediaPresence,
      online_presence_need: onlinePresenceNeed,
    },
    explanation: `Score ${totalScore}/100: ${reasons.join("; ")}. This metric summarizes observable online presence gaps and reachability, not confirmed purchase intent.`,
  }
}
