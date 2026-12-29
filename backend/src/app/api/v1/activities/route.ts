import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { getSupabaseAdmin } from "@/lib/supabase"
import { createErrorResponse, createSuccessResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const leadId = request.nextUrl.searchParams.get("lead_id")
  const limit = Math.min(
    100,
    Math.max(1, parseInt(request.nextUrl.searchParams.get("limit") || "50", 10) || 50),
  )

  try {
    const admin = getSupabaseAdmin()
    let query = admin
      .from("lead_activities")
      .select("*")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })
      .limit(limit)

    if (leadId) {
      query = query.eq("lead_id", leadId)
    }

    const { data, error } = await query
    if (error) {
      return createErrorResponse(error.message, 500, "DATABASE_ERROR", request)
    }

    return createSuccessResponse({ activities: data || [] }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load activities"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
