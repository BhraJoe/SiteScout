import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { removeTeamMember } from "@/modules/teams/team.service"
import {
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api-response"

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string; memberId: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id, memberId } = await context.params

  try {
    const removed = await removeTeamMember(id, auth.user.id, memberId)
    if (!removed) {
      return createErrorResponse("Team member not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ removed: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to remove team member"
    const status = message.includes("Only the team owner") ? 403 : 500
    return createErrorResponse(message, status, "REMOVE_MEMBER_ERROR", request)
  }
}
