import type { NextRequest } from "next/server"
import { createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  return createSuccessResponse(
    {
      service: "SiteScout Auth API",
      endpoints: [
        "POST /api/v1/auth/login",
        "POST /api/v1/auth/register",
        "POST /api/v1/auth/logout",
        "POST /api/v1/auth/forgot-password",
        "GET /api/v1/auth/session",
        "GET|PUT /api/v1/auth/profile",
      ],
    },
    200,
    request,
  )
}
