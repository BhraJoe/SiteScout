import { describe, it, expect } from "vitest"
import { calculateOpportunityScore } from "@/modules/businesses/opportunity-scoring.service"

describe("Opportunity Scoring Service", () => {
  it("scores businesses without websites and strong contact/activity signals higher than businesses with active websites", () => {
    const noWebsiteScore = calculateOpportunityScore({
      website_status: "no_website",
      phone: "+233244123456",
      email: "info@kumasikitchen.gh",
      address: "Adum, Kumasi",
      category: "Restaurants",
      rating: 4.5,
      user_rating_count: 65,
      business_status: "OPERATIONAL",
      social_links: { "instagram.com": "https://instagram.com/kumasikitchen" },
    })

    const hasWebsiteScore = calculateOpportunityScore({
      website_status: "website_found",
      website: "https://accrahotel.com",
      phone: "+233244123456",
      address: "Osu, Accra",
      category: "Restaurants",
      rating: 4.5,
      user_rating_count: 65,
      business_status: "OPERATIONAL",
    })

    expect(noWebsiteScore.score).toBeGreaterThan(hasWebsiteScore.score)
    expect(noWebsiteScore.score).toBeGreaterThanOrEqual(80)
    expect(noWebsiteScore.score).toBeLessThanOrEqual(100)
    expect(hasWebsiteScore.score).toBeGreaterThanOrEqual(0)
  })

  it("includes transparent 5-factor breakdown and avoids claiming purchase intent", () => {
    const result = calculateOpportunityScore({
      website_status: "needs_verification",
      phone: "+233201112233",
      category: "Hotels",
    })

    expect(result.factors).toHaveProperty("website_availability")
    expect(result.factors).toHaveProperty("contact_information")
    expect(result.factors).toHaveProperty("business_activity")
    expect(result.factors).toHaveProperty("social_media_presence")
    expect(result.factors).toHaveProperty("online_presence_need")
    expect(result.explanation.toLowerCase()).not.toContain("wants to buy")
    expect(result.explanation.toLowerCase()).toContain("not confirmed purchase intent")
  })
})
