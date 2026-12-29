import { afterEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { getIntegrationHealth } from "@/modules/integrations/health"
import { GET } from "@/app/api/v1/integrations/health/route"

describe("Integration Health", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("reports healthy when Supabase is configured", () => {
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co")
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-key")
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "your-google-places-api-key")

    const health = getIntegrationHealth()

    expect(health.status).toBe("healthy")
    expect(health.services).toEqual({
      supabase: true,
      google_places: false,
    })
    expect(Date.parse(health.timestamp)).not.toBeNaN()
  })

  it("reports degraded when Supabase is missing and returns JSON from route", async () => {
    vi.stubEnv("SUPABASE_URL", "")
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "")
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "")
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "real-google-key")

    const req = new NextRequest("http://localhost:4000/api/v1/integrations/health")
    const res = await GET(req)
    const body = await res.json()

    expect(res.status).toBe(200)
    expect(body.success).toBe(true)
    expect(body.data.status).toBe("degraded")
    expect(body.data.services).toEqual({
      supabase: false,
      google_places: true,
    })
  })
})
