import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { discoverBusinesses } from "@/modules/discovery/discovery.service"
import { discoverBusinessesSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"
import type { WebsiteStatus } from "@/types"

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(discoverBusinessesSchema, request)
  if (!validation.success) return validation.error

  const data = validation.data
  if (!data.category && !data.name && !data.city && !data.region) {
    return createErrorResponse(
      "Please provide at least a category, business name, city, or region to discover businesses.",
      400,
      "MISSING_SEARCH_CRITERIA",
      request,
    )
  }

  try {
    const result = await discoverBusinesses({
      userId: auth.user.id,
      country: data.country,
      region: data.region,
      city: data.city,
      category: data.category,
      name: data.name,
      website_status: data.website_status as WebsiteStatus | undefined,
      discovery_source: data.discovery_source,
      page_token: data.page_token,
      limit: data.limit,
    })

    return createSuccessResponse(result, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Business discovery failed"
    const isConfigIssue =
      message.toLowerCase().includes("not configured") ||
      message.toLowerCase().includes("authorized api") ||
      message.toLowerCase().includes("unavailable")
    return createErrorResponse(
      message,
      isConfigIssue ? 400 : 500,
      isConfigIssue ? "INTEGRATION_UNAVAILABLE" : "DISCOVERY_ERROR",
      request,
    )
  }
}
