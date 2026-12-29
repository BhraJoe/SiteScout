import { describe, it, expect, vi, afterEach } from "vitest"
import {
  classifyInitialWebsiteUrl,
  verifyBusinessWebsite,
} from "@/modules/businesses/website-detector.service"

describe("Website Detector Service", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("classifies missing website URL at discovery as needs_verification (not no_website)", () => {
    const result = classifyInitialWebsiteUrl(null)
    expect(result.status).toBe("needs_verification")
    expect(result.normalizedUrl).toBeNull()
    expect(result.details.reason).toContain("Missing fields do not prove")
  })

  it("identifies social media links separately from standalone websites", () => {
    const result = classifyInitialWebsiteUrl("https://instagram.com/kumasigrill")
    expect(result.status).toBe("needs_verification")
    expect(result.details.isSocialOnly).toBe(true)
    expect(result.socialLinks["instagram.com"]).toBe(
      "https://instagram.com/kumasigrill",
    )
  })

  it("marks social-only URL as no_website when actively verified", async () => {
    const result = await verifyBusinessWebsite("https://facebook.com/accrabakery")
    expect(result.status).toBe("no_website")
    expect(result.details.isSocialOnly).toBe(true)
    expect(result.details.reachable).toBe(false)
  })

  it("marks HTTP 200 responding websites as website_found", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 200 }),
    )
    const result = await verifyBusinessWebsite("https://accrahotel.com.gh")
    expect(result.status).toBe("website_found")
    expect(result.details.reachable).toBe(true)
    expect(result.details.httpStatus).toBe(200)
  })

  it("marks unreachable or 500 websites as website_unavailable", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 503 }),
    )
    const result = await verifyBusinessWebsite("https://broken-site-gh.com")
    expect(result.status).toBe("website_unavailable")
    expect(result.details.reachable).toBe(false)
    expect(result.details.httpStatus).toBe(503)
  })

  it("confirms no_website when empty URL is verified with confirmNoWebsiteIfEmpty", async () => {
    const result = await verifyBusinessWebsite(null, {
      confirmNoWebsiteIfEmpty: true,
    })
    expect(result.status).toBe("no_website")
  })
})
