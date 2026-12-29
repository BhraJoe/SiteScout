import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { updateBusinessWebsiteStatusManually } from "@/modules/businesses/business.service"
import { updateWebsiteStatusSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(updateWebsiteStatusSchema, request)
  if (!validation.success) return validation.error

  const { id } = await context.params

  try {
    const business = await updateBusinessWebsiteStatusManually(
      id,
      validation.data.website_status,
      validation.data.website,
      auth.user.id,
    )
    if (!business) {
      return createErrorResponse("Business not found", 404, "NOT_FOUND", request)
    }

    return createSuccessResponse({ business }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update website status"
    return createErrorResponse(message, 500, "UPDATE_ERROR", request)
  }
}
