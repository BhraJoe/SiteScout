import {
  getGooglePlacesApiKey,
  getSupabaseServiceRoleKey,
  getSupabaseUrl,
} from "@/config/env"

export interface IntegrationHealth {
  status: "healthy" | "degraded"
  timestamp: string
  services: {
    supabase: boolean
    google_places: boolean
  }
}

export function getIntegrationHealth(): IntegrationHealth {
  const supabaseConfigured = Boolean(
    getSupabaseUrl() && getSupabaseServiceRoleKey(),
  )
  const googlePlacesKey = getGooglePlacesApiKey()
  const googlePlacesConfigured = Boolean(
    googlePlacesKey && googlePlacesKey !== "your-google-places-api-key",
  )

  return {
    status: supabaseConfigured ? "healthy" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      supabase: supabaseConfigured,
      google_places: googlePlacesConfigured,
    },
  }
}
