import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getOutreachEmailById,
  markOutreachEmailSent,
  deleteOutreachEmail,
} from "@/modules/outreach/outreach.service"
import {
  createErrorResponse,
  createSuccessResponse,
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
    const email = await getOutreachEmailById(id, auth.user.id)
    if (!email) {
      return createErrorResponse("Outreach email not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ email }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load outreach email"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  try {
    const email = await markOutreachEmailSent(id, auth.user.id)
    if (!email) {
      return createErrorResponse("Outreach email not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ email }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to mark outreach email sent"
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
    const deleted = await deleteOutreachEmail(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("Outreach email not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete outreach email"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
