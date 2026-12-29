import type { DiscoverySourceStatus } from "@/types"
import type {
  DiscoveryAdapterResult,
  DiscoverySearchQuery,
  DiscoverySourceAdapter,
  NormalizedDiscoveredBusiness,
} from "./types"

const NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search"

interface NominatimPlace {
  place_id: number
  osm_id: number
  osm_type: string
  licensestring: string
  display_name: string
  lat: string
  lon: string
  class: string
  type: string
  address?: {
    city?: string
    town?: string
    village?: string
    state?: string
    country?: string
    country_code?: string
    postcode?: string
    suburb?: string
    neighbourhood?: string
  }
  boundingbox?: string[]
}

function normalizeNominatimPlace(
  place: NominatimPlace,
  fallback: { country: string; region?: string; city?: string; category?: string },
): NormalizedDiscoveredBusiness {
  const country =
    place.address?.country || fallback.country || "Ghana"
  const region =
    place.address?.state || fallback.region || "Greater Accra"
  const city =
    place.address?.city ||
    place.address?.town ||
    place.address?.village ||
    fallback.city ||
    region

  const category =
    place.class && place.type
      ? `${place.class.charAt(0).toUpperCase() + place.class.slice(1)} ${place.type}`
      : fallback.category || "Business"

  return {
    name: place.display_name || "Unnamed Business",
    category,
    country,
    region,
    city,
    address: undefined,
    phone: null,
    email: null,
    website: null,
    place_id: null,
    external_id: `${place.osm_type}${place.osm_id}`,
    latitude: parseFloat(place.lat) || null,
    longitude: parseFloat(place.lon) || null,
    description: null,
    rating: null,
    user_rating_count: null,
    business_status: null,
    discovery_source: "OpenStreetMap",
  }
}

export class OpenStreetMapAdapter implements DiscoverySourceAdapter {
  readonly name = "OpenStreetMap"
  readonly type = "api" as const
  readonly requiresApiKey = false

  isAvailable(): boolean {
    return true
  }

  getStatus(): DiscoverySourceStatus {
    return {
      name: this.name,
      available: true,
      requiresApiKey: this.requiresApiKey,
      type: this.type,
      message:
        "OpenStreetMap (Nominatim) is configured and ready for free business discovery. No API key required.",
      lastChecked: new Date().toISOString(),
    }
  }

  async search(query: DiscoverySearchQuery): Promise<DiscoveryAdapterResult> {
    const locationParts = [query.city, query.region, query.country].filter(Boolean)
    const locationText = locationParts.join(", ") || "Ghana"

    const queries: string[] = []
    if (query.name && query.category) {
      queries.push(`${query.name} ${query.category} ${locationText}`)
      queries.push(`${query.name} ${locationText}`)
    } else if (query.name) {
      queries.push(`${query.name} ${locationText}`)
    } else if (query.category) {
      queries.push(`${query.category} ${locationText}`)
    }
    queries.push(locationText)

    let allResults: NominatimPlace[] = []
    let lastError: Error | null = null

    for (const q of queries) {
      const params = new URLSearchParams({
        format: "json",
        q,
        limit: String(Math.min(Math.max(query.limit, 1), 50)),
        "accept-language": "en",
      })

      try {
        const response = await fetch(`${NOMINATIM_SEARCH_URL}?${params}`, {
          headers: {
            "Accept": "application/json",
            "User-Agent": "SiteScout/1.0 (https://localhost:3000)",
          },
        })

        if (!response.ok) {
          const errorBody = await response.text().catch(() => "")
          lastError = new Error(`OpenStreetMap error (${response.status}): ${errorBody || response.statusText}`)
          continue
        }

        const data = (await response.json()) as NominatimPlace[]
        allResults = allResults.concat(data)

        if (allResults.length >= query.limit) break
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err))
        continue
      }
    }

    if (allResults.length === 0 && lastError) {
      throw lastError
    }

    const results = allResults
      .slice(0, query.limit)
      .map((place) =>
        normalizeNominatimPlace(place, {
          country: query.country,
          region: query.region,
          city: query.city,
          category: query.category,
        }),
      )

    return {
      results,
      source: this.name,
    }
  }
}

export const openStreetMapAdapter = new OpenStreetMapAdapter()
