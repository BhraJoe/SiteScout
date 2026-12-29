import type { DiscoverySourceStatus } from "@/types"
import { googlePlacesAdapter } from "./google-places.adapter"
import { openStreetMapAdapter } from "./openstreetmap.adapter"
import {
  businessGhanaAdapter,
  ghanaYelloAdapter,
  yellowPagesGhanaAdapter,
} from "./directory-adapters"
import type { DiscoverySourceAdapter } from "./types"

export class IntegrationRegistry {
  private readonly adapters: DiscoverySourceAdapter[]

  constructor(adapters: DiscoverySourceAdapter[]) {
    this.adapters = adapters
  }

  getAllStatuses(): DiscoverySourceStatus[] {
    return this.adapters.map((adapter) => adapter.getStatus())
  }

  getAdapter(name: string): DiscoverySourceAdapter | undefined {
    return this.adapters.find(
      (adapter) => adapter.name.toLowerCase() === name.toLowerCase(),
    )
  }

  getAvailableAdapters(): DiscoverySourceAdapter[] {
    return this.adapters.filter((adapter) => adapter.isAvailable())
  }

  getDefaultAvailableAdapter(): DiscoverySourceAdapter | undefined {
    return this.getAvailableAdapters()[0]
  }
}

export const integrationRegistry = new IntegrationRegistry([
  googlePlacesAdapter,
  openStreetMapAdapter,
  businessGhanaAdapter,
  yellowPagesGhanaAdapter,
  ghanaYelloAdapter,
])
