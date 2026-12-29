import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { getDashboardStats } from "@/modules/users/dashboard.service"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  try {
    const stats = await getDashboardStats(auth.user.id)
    return createSuccessResponse(stats, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load dashboard stats"
    return createErrorResponse(message, 500, "DASHBOARD_ERROR", request)
  }
}
