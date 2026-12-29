import type { DiscoverySourceStatus } from "@/types"

export interface DiscoverySearchQuery {
  country: string
  region?: string
  city?: string
  category?: string
  name?: string
  pageToken?: string
  limit: number
}

export interface NormalizedDiscoveredBusiness {
  name: string
  category: string
  country: string
  region: string
  city: string
  address?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  place_id?: string | null
  external_id: string
  latitude?: number | null
  longitude?: number | null
  description?: string | null
  rating?: number | null
  user_rating_count?: number | null
  business_status?: string | null
  discovery_source: string
}

export interface DiscoveryAdapterResult {
  results: NormalizedDiscoveredBusiness[]
  nextPageToken?: string
  source: string
}

export interface DiscoverySourceAdapter {
  readonly name: string
  readonly type: "api" | "directory"
  readonly requiresApiKey: boolean
  isAvailable(): boolean
  getStatus(): DiscoverySourceStatus
  search(query: DiscoverySearchQuery): Promise<DiscoveryAdapterResult>
}
