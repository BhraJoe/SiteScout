import type { NextRequest } from "next/server"
import { createSupabaseAnonClient } from "@/lib/supabase"
import { loginSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function POST(request: NextRequest) {
  const validation = await validateRequest(loginSchema, request)
  if (!validation.success) return validation.error

  const { email, password } = validation.data

  try {
    const supabase = createSupabaseAnonClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error || !data.session) {
      return createErrorResponse(
        error?.message || "Invalid email or password",
        401,
        "INVALID_CREDENTIALS",
        request,
      )
    }

    return createSuccessResponse(
      {
        user: data.user,
        session: {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
        },
      },
      200,
      request,
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication failed"
    return createErrorResponse(message, 500, "AUTH_ERROR", request)
  }
}
