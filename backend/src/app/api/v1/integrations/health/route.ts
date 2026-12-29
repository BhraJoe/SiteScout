import type { NextRequest } from "next/server"
import { getGooglePlacesApiKey, getSupabaseServiceRoleKey, getSupabaseUrl } from "@/config/env"
import { createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const supabaseConfigured = Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey())
  const googlePlacesKey = getGooglePlacesApiKey()
  const googlePlacesConfigured = Boolean(
    googlePlacesKey && googlePlacesKey !== "your-google-places-api-key",
  )

  return createSuccessResponse(
    {
      status: supabaseConfigured ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      services: {
        supabase: supabaseConfigured,
        google_places: googlePlacesConfigured,
      },
    },
    200,
    request,
  )
}
