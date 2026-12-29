import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  deleteLead,
  getLeadDetails,
  updateLead,
} from "@/modules/leads/lead.service"
import { updateLeadSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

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
    const details = await getLeadDetails(auth.user.id, id)
    if (!details) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse(details, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load lead"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(updateLeadSchema, request)
  if (!validation.success) return validation.error

  const { id } = await context.params

  try {
    const lead = await updateLead(auth.user.id, id, validation.data)
    if (!lead) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ lead }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update lead"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  try {
    const deleted = await deleteLead(auth.user.id, id)
    if (!deleted) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete lead"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
