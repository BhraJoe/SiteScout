import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { recordContactAttempt } from "@/modules/leads/lead.service"
import { recordContactSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(recordContactSchema, request)
  if (!validation.success) return validation.error

  try {
    const activity = await recordContactAttempt(
      auth.user.id,
      validation.data.lead_id,
      validation.data.channel,
      validation.data.notes,
    )

    if (!activity) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }

    return createSuccessResponse({ activity }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to record contact"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
