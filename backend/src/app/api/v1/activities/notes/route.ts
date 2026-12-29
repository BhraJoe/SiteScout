import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { addLeadNote } from "@/modules/leads/lead.service"
import { createNoteSchema } from "@/lib/validation"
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

  const validation = await validateRequest(createNoteSchema, request)
  if (!validation.success) return validation.error

  try {
    const note = await addLeadNote(
      auth.user.id,
      validation.data.lead_id,
      validation.data.content,
    )

    if (!note) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }

    return createSuccessResponse({ note }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create note"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
