import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getWebsiteAuditById,
  completeWebsiteAudit,
  deleteWebsiteAudit,
} from "@/modules/website-audit/website-audit.service"
import { completeWebsiteAuditSchema } from "@/lib/validation"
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
    const audit = await getWebsiteAuditById(id, auth.user.id)
    if (!audit) {
      return createErrorResponse("Audit not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ audit }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load audit"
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

  const validation = await validateRequest(completeWebsiteAuditSchema, request)
  if (!validation.success) return validation.error

  try {
    const audit = await completeWebsiteAudit(id, auth.user.id, validation.data)
    if (!audit) {
      return createErrorResponse("Audit not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ audit }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to complete audit"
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
    const deleted = await deleteWebsiteAudit(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("Audit not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete audit"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
