import type { NextRequest } from "next/server"
import { createSupabaseAnonClient } from "@/lib/supabase"
import { registerSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function POST(request: NextRequest) {
  const validation = await validateRequest(registerSchema, request)
  if (!validation.success) return validation.error

  const { email, password, full_name, country } = validation.data

  try {
    const supabase = createSupabaseAnonClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: full_name || "",
          country: country || "Ghana",
        },
      },
    })

    if (error) {
      return createErrorResponse(
        error.message,
        400,
        "REGISTRATION_FAILED",
        request,
      )
    }

    return createSuccessResponse(
      {
        user: data.user,
        session: data.session
          ? {
              access_token: data.session.access_token,
              refresh_token: data.session.refresh_token,
              expires_at: data.session.expires_at,
            }
          : null,
        message: data.session
          ? "Registration successful"
          : "Registration successful. Please check your email to confirm your account.",
      },
      201,
      request,
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration failed"
    return createErrorResponse(message, 500, "AUTH_ERROR", request)
  }
}
