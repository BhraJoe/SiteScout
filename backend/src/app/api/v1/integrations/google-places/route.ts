import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { googlePlacesAdapter } from "@/modules/integrations/google-places.adapter"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const status = googlePlacesAdapter.getStatus()
  return createSuccessResponse(
    {
      ...status,
      configured: status.available,
    },
    200,
    request,
  )
}
