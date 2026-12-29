import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { integrationRegistry } from "@/modules/integrations/integration-registry"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  return createSuccessResponse(
    { sources: integrationRegistry.getAllStatuses() },
    200,
    request,
  )
}
