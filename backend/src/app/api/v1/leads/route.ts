import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  createLead,
  DuplicateLeadError,
  listLeads,
} from "@/modules/leads/lead.service"
import { createLeadSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"
import type { LeadStatus, WebsiteStatus } from "@/types"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const sp = request.nextUrl.searchParams
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1)
  const limit = Math.min(100, Math.max(1, parseInt(sp.get("limit") || "20", 10) || 20))
  const status = (sp.get("status") || undefined) as LeadStatus | undefined
  const website_status = (sp.get("website_status") || undefined) as WebsiteStatus | undefined
  const category = sp.get("category") || undefined
  const region = sp.get("region") || undefined
  const search = sp.get("search") || undefined
  const sort_by = (sp.get("sort_by") || "created_at") as
    | "created_at"
    | "opportunity_score"
    | "name"
    | "follow_up_date"
    | "last_contacted_at"
  const sort_order = (sp.get("sort_order") === "asc" ? "asc" : "desc") as "asc" | "desc"

  try {
    const result = await listLeads({
      userId: auth.user.id,
      status,
      website_status,
      category,
      region,
      search,
      sort_by,
      sort_order,
      page,
      limit,
    })

    return createSuccessResponse(result, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list leads"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(createLeadSchema, request)
  if (!validation.success) return validation.error

  try {
    const lead = await createLead(auth.user.id, validation.data)
    return createSuccessResponse({ lead }, 201, request)
  } catch (err: unknown) {
    if (err instanceof DuplicateLeadError) {
      return createErrorResponse(err.message, 409, "DUPLICATE_LEAD", request)
    }
    const message = err instanceof Error ? err.message : "Failed to create lead"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
