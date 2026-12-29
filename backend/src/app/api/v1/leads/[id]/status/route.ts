import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { updateLeadStatus } from "@/modules/leads/lead.service"
import { updateLeadStatusSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

async function handleStatusUpdate(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(updateLeadStatusSchema, request)
  if (!validation.success) return validation.error

  const { id } = await context.params

  try {
    const lead = await updateLeadStatus(auth.user.id, id, validation.data.status)
    if (!lead) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ lead }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update lead status"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return handleStatusUpdate(request, context)
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return handleStatusUpdate(request, context)
}
