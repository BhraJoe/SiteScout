import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getScheduledJobById,
  updateScheduledJob,
  deleteScheduledJob,
} from "@/modules/scheduled-discovery/scheduled-discovery.service"
import { updateScheduledJobSchema } from "@/lib/validation"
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
    const job = await getScheduledJobById(id, auth.user.id)
    if (!job) {
      return createErrorResponse("Scheduled job not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ job }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load scheduled job"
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

  const validation = await validateRequest(updateScheduledJobSchema, request)
  if (!validation.success) return validation.error

  try {
    const job = await updateScheduledJob(id, auth.user.id, validation.data)
    if (!job) {
      return createErrorResponse("Scheduled job not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ job }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update scheduled job"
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
    const deleted = await deleteScheduledJob(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("Scheduled job not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete scheduled job"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
