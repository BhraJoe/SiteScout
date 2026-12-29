import { describe, it, expect } from "vitest"
import {
  BUSINESS_CATEGORIES,
  GHANA_REGIONS,
  LEAD_STATUS_OPTIONS,
  WEBSITE_STATUS_OPTIONS,
} from "@/lib/constants"

describe("SiteScout Domain Constants", () => {
  it("includes all 16 regions of Ghana", () => {
    expect(GHANA_REGIONS).toHaveLength(16)
    expect(GHANA_REGIONS).toContain("Ashanti")
    expect(GHANA_REGIONS).toContain("Greater Accra")
    expect(GHANA_REGIONS).toContain("Savannah")
    expect(GHANA_REGIONS).toContain("North East")
  })

  it("includes all 21 required business categories", () => {
    expect(BUSINESS_CATEGORIES).toHaveLength(21)
    expect(BUSINESS_CATEGORIES).toContain("Restaurants")
    expect(BUSINESS_CATEGORIES).toContain("Pharmacies")
    expect(BUSINESS_CATEGORIES).toContain("Printing companies")
  })

  it("defines the 4 website statuses and 8 lead statuses", () => {
    expect(WEBSITE_STATUS_OPTIONS).toHaveLength(4)
    expect(LEAD_STATUS_OPTIONS).toHaveLength(8)
  })
})
