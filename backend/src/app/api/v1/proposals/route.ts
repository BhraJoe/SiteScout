import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  createProposalTemplate,
  listProposalTemplates,
} from "@/modules/proposals/proposal.service"
import { createProposalTemplateSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  try {
    const templates = await listProposalTemplates(auth.user.id)
    return createSuccessResponse({ templates }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list proposal templates"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(createProposalTemplateSchema, request)
  if (!validation.success) return validation.error

  try {
    const template = await createProposalTemplate(auth.user.id, validation.data)
    return createSuccessResponse({ template }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create proposal template"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
