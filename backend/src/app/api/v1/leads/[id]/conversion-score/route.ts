import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { updateLeadConversionScore } from "@/modules/conversion-scoring/conversion-scoring.service"
import {
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api-response"

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  try {
    const lead = await updateLeadConversionScore(auth.user.id, id)
    if (!lead) {
      return createErrorResponse("Lead not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ lead }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to calculate conversion score"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
