import { GHANA_REGIONS } from "@/config/constants"
import { getGooglePlacesApiKey } from "@/config/env"
import type { DiscoverySourceStatus } from "@/types"
import type {
  DiscoveryAdapterResult,
  DiscoverySearchQuery,
  DiscoverySourceAdapter,
  NormalizedDiscoveredBusiness,
} from "./types"

const PLACES_SEARCH_TEXT_URL = "https://places.googleapis.com/v1/places:searchText"

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.addressComponents",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.primaryType",
  "places.primaryTypeDisplayName",
  "places.location",
  "places.editorialSummary",
  "places.businessStatus",
  "places.rating",
  "places.userRatingCount",
  "nextPageToken",
].join(",")

interface GoogleAddressComponent {
  longText?: string
  shortText?: string
  types?: string[]
}

interface GooglePlaceItem {
  id: string
  displayName?: { text?: string }
  formattedAddress?: string
  addressComponents?: GoogleAddressComponent[]
  nationalPhoneNumber?: string
  internationalPhoneNumber?: string
  websiteUri?: string
  primaryType?: string
  primaryTypeDisplayName?: { text?: string }
  location?: { latitude?: number; longitude?: number }
  editorialSummary?: { text?: string }
  businessStatus?: string
  rating?: number
  userRatingCount?: number
}

function getLocationCenter(region?: string): { latitude: number; longitude: number } {
  if (region) {
    const match = GHANA_REGIONS.find(
      (r) => r.name.toLowerCase() === region.toLowerCase(),
    )
    if (match) {
      return { latitude: match.latitude, longitude: match.longitude }
    }
  }
  return { latitude: 5.6037, longitude: -0.1870 } // Greater Accra default
}

function extractAddressPart(
  components: GoogleAddressComponent[] | undefined,
  types: string[],
): string | undefined {
  if (!components) return undefined
  for (const type of types) {
    const found = components.find((c) => c.types?.includes(type))
    if (found?.longText) return found.longText
  }
  return undefined
}

export function normalizeGooglePlace(
  place: GooglePlaceItem,
  fallback: { country: string; region?: string; city?: string; category?: string },
): NormalizedDiscoveredBusiness {
  const country =
    extractAddressPart(place.addressComponents, ["country"]) ||
    fallback.country ||
    "Ghana"
  const regionRaw =
    extractAddressPart(place.addressComponents, ["administrative_area_level_1"]) ||
    fallback.region ||
    "Greater Accra"
  const region = regionRaw.replace(/\s+Region$/i, "").trim()
  const city =
    extractAddressPart(place.addressComponents, [
      "locality",
      "administrative_area_level_2",
      "sublocality_level_1",
    ]) ||
    fallback.city ||
    region

  const category =
    place.primaryTypeDisplayName?.text ||
    fallback.category ||
    (place.primaryType ? place.primaryType.replace(/_/g, " ") : "Business")

  return {
    name: place.displayName?.text || "Unnamed Business",
    category,
    country,
    region,
    city,
    address: place.formattedAddress || null,
    phone: place.internationalPhoneNumber || place.nationalPhoneNumber || null,
    email: null,
    website: place.websiteUri || null,
    place_id: place.id,
    external_id: place.id,
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    description: place.editorialSummary?.text || null,
    rating: place.rating ?? null,
    user_rating_count: place.userRatingCount ?? null,
    business_status: place.businessStatus ?? null,
    discovery_source: "Google Places",
  }
}

export class GooglePlacesAdapter implements DiscoverySourceAdapter {
  readonly name = "Google Places"
  readonly type = "api" as const
  readonly requiresApiKey = true

  isAvailable(): boolean {
    const key = getGooglePlacesApiKey()
    return Boolean(key && key !== "your-google-places-api-key")
  }

  getStatus(): DiscoverySourceStatus {
    const available = this.isAvailable()
    return {
      name: this.name,
      available,
      requiresApiKey: this.requiresApiKey,
      type: this.type,
      message: available
        ? "Google Places API (New) is configured and ready for live business discovery."
        : "Google Places API key is not configured. Add GOOGLE_PLACES_API_KEY to backend/.env.",
      lastChecked: new Date().toISOString(),
    }
  }

  async search(query: DiscoverySearchQuery): Promise<DiscoveryAdapterResult> {
    const apiKey = getGooglePlacesApiKey()
    if (!this.isAvailable()) {
      throw new Error(
        "Google Places API key is not configured. Please add GOOGLE_PLACES_API_KEY in the backend environment.",
      )
    }

    const locationParts = [query.city, query.region, query.country].filter(Boolean)
    const locationText = locationParts.join(", ") || "Ghana"
    const textQuery = query.name
      ? `${query.name}${query.category ? ` ${query.category}` : ""} in ${locationText}`
      : `${query.category || "businesses"} in ${locationText}`

    const center = getLocationCenter(query.region)
    const radius = query.city ? 15000 : 40000

    const response = await fetch(PLACES_SEARCH_TEXT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify({
        textQuery,
        locationBias: {
          circle: {
            center,
            radius,
          },
        },
        pageSize: Math.min(Math.max(query.limit, 1), 20),
        ...(query.pageToken ? { pageToken: query.pageToken } : {}),
      }),
    })

    if (response.status === 429) {
      throw new Error("Google Places API rate limit reached. Please retry shortly.")
    }

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "")
      throw new Error(`Google Places API error (${response.status}): ${errorBody || response.statusText}`)
    }

    const data = (await response.json()) as {
      places?: GooglePlaceItem[]
      nextPageToken?: string
    }

    const results = (data.places || []).map((place) =>
      normalizeGooglePlace(place, {
        country: query.country,
        region: query.region,
        city: query.city,
        category: query.category,
      }),
    )

    return {
      results,
      nextPageToken: data.nextPageToken,
      source: this.name,
    }
  }
}

export const googlePlacesAdapter = new GooglePlacesAdapter()
