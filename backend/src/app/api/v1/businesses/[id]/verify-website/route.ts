import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { verifyAndUpdateBusinessWebsite } from "@/modules/businesses/business.service"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  try {
    const business = await verifyAndUpdateBusinessWebsite(id, auth.user.id)
    if (!business) {
      return createErrorResponse("Business not found", 404, "NOT_FOUND", request)
    }

    return createSuccessResponse({ business }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Verification failed"
    return createErrorResponse(message, 500, "VERIFICATION_ERROR", request)
  }
}
