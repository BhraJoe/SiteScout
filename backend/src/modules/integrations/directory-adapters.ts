import type { DiscoverySourceStatus } from "@/types"
import type {
  DiscoveryAdapterResult,
  DiscoverySearchQuery,
  DiscoverySourceAdapter,
} from "./types"

class UnconfiguredDirectoryAdapter implements DiscoverySourceAdapter {
  readonly name: string
  readonly type = "directory" as const
  readonly requiresApiKey: boolean
  private readonly unavailableMessage: string

  constructor(
    name: string,
    requiresApiKey: boolean,
    unavailableMessage: string,
  ) {
    this.name = name
    this.requiresApiKey = requiresApiKey
    this.unavailableMessage = unavailableMessage
  }

  isAvailable(): boolean {
    return false
  }

  getStatus(): DiscoverySourceStatus {
    return {
      name: this.name,
      available: false,
      requiresApiKey: this.requiresApiKey,
      type: this.type,
      message: this.unavailableMessage,
      lastChecked: new Date().toISOString(),
    }
  }

  async search(_query: DiscoverySearchQuery): Promise<DiscoveryAdapterResult> {
    throw new Error(this.unavailableMessage)
  }
}

export const businessGhanaAdapter = new UnconfiguredDirectoryAdapter(
  "BusinessGhana",
  false,
  "BusinessGhana does not provide a public authorized API integration. Configure an authorized partner feed to enable this source.",
)

export const yellowPagesGhanaAdapter = new UnconfiguredDirectoryAdapter(
  "Yellow Pages Ghana",
  false,
  "Yellow Pages Ghana does not provide a public authorized API integration. Configure an authorized partner feed to enable this source.",
)

export const ghanaYelloAdapter = new UnconfiguredDirectoryAdapter(
  "GhanaYello",
  false,
  "GhanaYello integration is unavailable until an authorized API access method is configured.",
)
