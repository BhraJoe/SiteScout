import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getSmsMessageById,
  markSmsSent,
  deleteSmsMessage,
} from "@/modules/sms/sms.service"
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
    const message = await getSmsMessageById(id, auth.user.id)
    if (!message) {
      return createErrorResponse("SMS message not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ message }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load SMS message"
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
    const message = await markSmsSent(id, auth.user.id)
    if (!message) {
      return createErrorResponse("SMS message not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ message }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to mark SMS sent"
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
    const deleted = await deleteSmsMessage(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("SMS message not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete SMS message"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
