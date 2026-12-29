import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { getBusinessById } from "@/modules/businesses/business.service"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  try {
    const result = await getBusinessById(id, auth.user.id)
    if (!result) {
      return createErrorResponse("Business not found", 404, "NOT_FOUND", request)
    }

    return createSuccessResponse(result, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load business"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
