import type { NextRequest } from "next/server"
import {
  authenticateRequest,
  getOrCreateProfile,
  updateUserProfile,
} from "@/modules/auth/auth.service"
import { updateProfileSchema } from "@/lib/validation"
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
    const profile = await getOrCreateProfile(auth.user)
    return createSuccessResponse(
      {
        profile,
        user: {
          id: auth.user.id,
          email: auth.user.email,
        },
      },
      200,
      request,
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load profile"
    return createErrorResponse(message, 500, "PROFILE_ERROR", request)
  }
}

export async function PUT(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(updateProfileSchema, request)
  if (!validation.success) return validation.error

  try {
    await getOrCreateProfile(auth.user)
    const profile = await updateUserProfile(auth.user.id, validation.data)
    return createSuccessResponse({ profile }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to update profile"
    return createErrorResponse(message, 500, "PROFILE_UPDATE_ERROR", request)
  }
}
