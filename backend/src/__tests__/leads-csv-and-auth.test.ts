import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"
import { buildLeadsCsv, DuplicateLeadError } from "@/modules/leads/lead.service"
import { GET as getLeadsRoute } from "@/app/api/v1/leads/route"
import { GET as getBusinessesRoute } from "@/app/api/v1/businesses/route"
import { GET as exportCsvRoute } from "@/app/api/v1/export/leads/csv/route"
import * as authService from "@/modules/auth/auth.service"

describe("CSV Export, Duplicate Errors & Endpoint Authorization", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it("exports valid CSV with all required columns, proper escaping, and formula neutralization", () => {
    const csv = buildLeadsCsv([
      {
        name: 'Kofi "Chef" Kitchen, Ltd',
        category: "Restaurants",
        country: "Ghana",
        region: "Ashanti",
        city: "Kumasi",
        address: "12 Adum Road",
        phone: "+233240001122",
        email: "hello@kofichef.gh",
        website: "",
        website_status: "no_website",
        discovery_source: "Google Places",
        status: "interested",
        opportunity_score: 88,
        date_discovered: "2026-12-29T10:00:00.000Z",
      },
      {
        name: "=CMD()",
        category: "Hotels",
        country: "Ghana",
        region: "Greater Accra",
        city: "Accra",
        address: "",
        phone: "",
        email: "",
        website: "",
        website_status: "needs_verification",
        discovery_source: "Manual",
        status: "new",
        opportunity_score: 65,
        date_discovered: "2026-12-29T11:00:00.000Z",
      },
    ])

    const lines = csv.split("\n")
    expect(lines[0]).toContain("Business Name,Category,Country,Region,City,Address,Phone,Email,Website,Website Status,Discovery Source,Lead Status,Opportunity Score,Date Discovered")
    expect(lines[1]).toContain('"Kofi ""Chef"" Kitchen, Ltd"')
    expect(lines[2]).toContain("'=CMD()")
  })

  it("constructs DuplicateLeadError cleanly", () => {
    const err = new DuplicateLeadError("Lead already exists")
    expect(err.name).toBe("DuplicateLeadError")
    expect(err.message).toBe("Lead already exists")
  })

  it("rejects unauthenticated requests with 401 on protected endpoints", async () => {
    vi.spyOn(authService, "authenticateRequest").mockResolvedValue(null)

    const leadsRes = await getLeadsRoute(
      new NextRequest("http://localhost:4000/api/v1/leads"),
    )
    expect(leadsRes.status).toBe(401)

    const businessesRes = await getBusinessesRoute(
      new NextRequest("http://localhost:4000/api/v1/businesses"),
    )
    expect(businessesRes.status).toBe(401)

    const csvRes = await exportCsvRoute(
      new NextRequest("http://localhost:4000/api/v1/export/leads/csv"),
    )
    expect(csvRes.status).toBe(401)
  })
})
