import type { NextRequest } from "next/server"
import { createSupabaseAnonClient } from "@/lib/supabase"
import { forgotPasswordSchema } from "@/lib/validation"
import { getAllowedOrigins } from "@/config/env"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function POST(request: NextRequest) {
  const validation = await validateRequest(forgotPasswordSchema, request)
  if (!validation.success) return validation.error

  try {
    const supabase = createSupabaseAnonClient()
    const origin = getAllowedOrigins()[0] || "http://localhost:3000"
    const { error } = await supabase.auth.resetPasswordForEmail(
      validation.data.email,
      {
        redirectTo: `${origin}/reset-password`,
      },
    )

    if (error) {
      return createErrorResponse(error.message, 400, "RESET_FAILED", request)
    }

    return createSuccessResponse(
      { message: "Password reset email sent if the account exists." },
      200,
      request,
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Reset failed"
    return createErrorResponse(message, 500, "AUTH_ERROR", request)
  }
}
