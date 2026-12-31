import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getProposalTemplateById,
  updateProposalTemplate,
  deleteProposalTemplate,
} from "@/modules/proposals/proposal.service"
import { updateProposalTemplateSchema } from "@/lib/validation"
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
    const template = await getProposalTemplateById(id, auth.user.id)
    if (!template) {
      return createErrorResponse("Proposal template not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ template }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load proposal template"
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

  const validation = await validateRequest(updateProposalTemplateSchema, request)
  if (!validation.success) return validation.error

  try {
    const template = await updateProposalTemplate(id, auth.user.id, validation.data)
    if (!template) {
      return createErrorResponse("Proposal template not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ template }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update proposal template"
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
    const deleted = await deleteProposalTemplate(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("Proposal template not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete proposal template"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
