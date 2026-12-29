import { describe, it, expect, vi, afterEach } from "vitest"
import { api, businessService, leadService } from "@/services/api"

describe("Frontend REST API Client", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("builds single-prefixed REST URLs with query parameters (no double URL prefix)", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: true,
          data: { businesses: [], total: 0, page: 1, limit: 20, total_pages: 1 },
        }),
        { status: 200 },
      ),
    )

    await businessService.list({
      country: "Ghana",
      region: "Ashanti",
      city: "Kumasi",
      category: "Restaurants",
    })

    expect(fetchSpy).toHaveBeenCalledTimes(1)
    const calledUrl = fetchSpy.mock.calls[0][0] as string
    expect(calledUrl).toBe(
      "http://localhost:4000/api/v1/businesses?country=Ghana&region=Ashanti&city=Kumasi&category=Restaurants",
    )
  })

  it("unwraps backend { success, data } envelope and surfaces API errors cleanly", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: { message: "Lead already exists", code: "DUPLICATE_LEAD" },
        }),
        { status: 409 },
      ),
    )

    await expect(
      leadService.create({ name: "Test Biz" }),
    ).rejects.toThrow("Lead already exists")
  })

  it("supports POST requests with JSON content-type", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true, data: { ok: true } }), {
        status: 200,
      }),
    )

    const res = await api.post<{ ok: boolean }>("/auth/logout", {})
    expect(res.ok).toBe(true)
    expect((fetchSpy.mock.calls[0][1] as RequestInit).method).toBe("POST")
  })
})
