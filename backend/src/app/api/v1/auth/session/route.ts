import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createSuccessResponse(
      { authenticated: false, user: null },
      200,
      request,
    )
  }

  return createSuccessResponse(
    {
      authenticated: true,
      user: {
        id: auth.user.id,
        email: auth.user.email,
      },
    },
    200,
    request,
  )
}
