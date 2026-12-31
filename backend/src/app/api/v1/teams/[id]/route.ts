import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getTeamById,
  updateTeam,
  deleteTeam,
} from "@/modules/teams/team.service"
import { updateTeamSchema } from "@/lib/validation"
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
    const team = await getTeamById(id, auth.user.id)
    if (!team) {
      return createErrorResponse("Team not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ team }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load team"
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

  const validation = await validateRequest(updateTeamSchema, request)
  if (!validation.success) return validation.error

  try {
    const team = await updateTeam(id, auth.user.id, validation.data)
    if (!team) {
      return createErrorResponse("Team not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ team }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update team"
    const status = message.includes("Only the team owner") ? 403 : 500
    return createErrorResponse(message, status, "UPDATE_ERROR", request)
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
    const deleted = await deleteTeam(id, auth.user.id)
    if (!deleted) {
      return createErrorResponse("Team not found", 404, "NOT_FOUND", request)
    }
    return createSuccessResponse({ deleted: true }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete team"
    const status = message.includes("Only the team owner") ? 403 : 500
    return createErrorResponse(message, status, "DELETE_ERROR", request)
  }
}
