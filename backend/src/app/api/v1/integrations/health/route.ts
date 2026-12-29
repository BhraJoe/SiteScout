import type { NextRequest } from "next/server"
import { createSuccessResponse } from "@/lib/api-response"
import { getIntegrationHealth } from "@/modules/integrations/health"

export async function GET(request: NextRequest) {
  return createSuccessResponse(getIntegrationHealth(), 200, request)
}
