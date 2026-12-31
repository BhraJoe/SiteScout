import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  listTeamMembers,
  addTeamMember,
} from "@/modules/teams/team.service"
import { addTeamMemberSchema } from "@/lib/validation"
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
    const members = await listTeamMembers(id, auth.user.id)
    return createSuccessResponse({ members }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list team members"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const { id } = await context.params

  const validation = await validateRequest(addTeamMemberSchema, request)
  if (!validation.success) return validation.error

  try {
    const member = await addTeamMember(id, auth.user.id, validation.data)
    return createSuccessResponse({ member }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to add team member"
    const status = message.includes("Only the team owner") ? 403 : 500
    return createErrorResponse(message, status, "ADD_MEMBER_ERROR", request)
  }
}
