import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { listBusinesses } from "@/modules/businesses/business.service"
import { listBusinessesSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"
import type { WebsiteStatus } from "@/types"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const sp = request.nextUrl.searchParams
  const parsed = listBusinessesSchema.safeParse({
    country: sp.get("country") || undefined,
    region: sp.get("region") || undefined,
    city: sp.get("city") || undefined,
    category: sp.get("category") || undefined,
    name: sp.get("name") || undefined,
    website_status: sp.get("website_status") || undefined,
    discovery_source: sp.get("discovery_source") || undefined,
    sort_by: sp.get("sort_by") || "created_at",
    sort_order: sp.get("sort_order") || "desc",
    page: sp.get("page") || "1",
    limit: sp.get("limit") || "20",
  })

  if (!parsed.success) {
    return createErrorResponse("Invalid query parameters", 400, "VALIDATION_ERROR", request)
  }

  try {
    const result = await listBusinesses({
      ...parsed.data,
      website_status: parsed.data.website_status as WebsiteStatus | undefined,
    })
    return createSuccessResponse(result, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list businesses"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(listBusinessesSchema, request)
  if (!validation.success) return validation.error

  try {
    const result = await listBusinesses({
      ...validation.data,
      website_status: validation.data.website_status as WebsiteStatus | undefined,
    })
    return createSuccessResponse(result, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to query businesses"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
