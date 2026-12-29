import { describe, it, expect, vi, afterEach } from "vitest"
import {
  GooglePlacesAdapter,
  normalizeGooglePlace,
} from "@/modules/integrations/google-places.adapter"
import { integrationRegistry } from "@/modules/integrations/integration-registry"

describe("Google Places & Directory Integrations", () => {
  afterEach(() => {
    vi.restoreAllMocks()
    delete process.env.GOOGLE_PLACES_API_KEY
  })

  it("normalizes Google Places API records into SiteScout schema with Ghana location components", () => {
    const normalized = normalizeGooglePlace(
      {
        id: "place_abc_123",
        displayName: { text: "Kumasi Royal Restaurant" },
        formattedAddress: "Adum High St, Kumasi, Ghana",
        addressComponents: [
          { longText: "Kumasi", types: ["locality"] },
          { longText: "Ashanti Region", types: ["administrative_area_level_1"] },
          { longText: "Ghana", types: ["country"] },
        ],
        internationalPhoneNumber: "+233 32 200 1234",
        primaryTypeDisplayName: { text: "Restaurants" },
        rating: 4.4,
        userRatingCount: 42,
        businessStatus: "OPERATIONAL",
      },
      { country: "Ghana", region: "Ashanti", city: "Kumasi", category: "Restaurants" },
    )

    expect(normalized.name).toBe("Kumasi Royal Restaurant")
    expect(normalized.country).toBe("Ghana")
    expect(normalized.region).toBe("Ashanti")
    expect(normalized.city).toBe("Kumasi")
    expect(normalized.website).toBeNull()
    expect(normalized.discovery_source).toBe("Google Places")
    expect(normalized.external_id).toBe("place_abc_123")
  })

  it("marks unconfigured directory integrations as unavailable without fabricating data", async () => {
    const statuses = integrationRegistry.getAllStatuses()
    const businessGhana = statuses.find((s) => s.name === "BusinessGhana")
    const yellowPages = statuses.find((s) => s.name === "Yellow Pages Ghana")

    expect(businessGhana?.available).toBe(false)
    expect(yellowPages?.available).toBe(false)

    const adapter = integrationRegistry.getAdapter("BusinessGhana")
    await expect(
      adapter!.search({ country: "Ghana", limit: 10 }),
    ).rejects.toThrow(/authorized/i)
  })

  it("throws a clear error when Google Places API key is missing", async () => {
    delete process.env.GOOGLE_PLACES_API_KEY
    const adapter = new GooglePlacesAdapter()
    expect(adapter.isAvailable()).toBe(false)
    await expect(
      adapter.search({ country: "Ghana", city: "Kumasi", category: "Restaurants", limit: 10 }),
    ).rejects.toThrow(/not configured/i)
  })

  it("executes Google Places search when API key is configured and handles pagination token", async () => {
    process.env.GOOGLE_PLACES_API_KEY = "test-api-key-value"
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          places: [
            {
              id: "gplace_1",
              displayName: { text: "Osu Spice" },
              formattedAddress: "Oxford St, Accra, Ghana",
            },
          ],
          nextPageToken: "next_tok_99",
        }),
        { status: 200 },
      ),
    )

    const adapter = new GooglePlacesAdapter()
    const res = await adapter.search({
      country: "Ghana",
      region: "Greater Accra",
      city: "Accra",
      category: "Restaurants",
      limit: 10,
    })

    expect(res.results).toHaveLength(1)
    expect(res.results[0].name).toBe("Osu Spice")
    expect(res.nextPageToken).toBe("next_tok_99")
  })
})
