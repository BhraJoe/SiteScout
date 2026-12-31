import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { listTeams, createTeam } from "@/modules/teams/team.service"
import { createTeamSchema } from "@/lib/validation"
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
    const teams = await listTeams(auth.user.id)
    return createSuccessResponse({ teams }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list teams"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(createTeamSchema, request)
  if (!validation.success) return validation.error

  try {
    const team = await createTeam(auth.user.id, validation.data)
    return createSuccessResponse({ team }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create team"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
