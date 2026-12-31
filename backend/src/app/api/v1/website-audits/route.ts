import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  createWebsiteAudit,
  listWebsiteAudits,
} from "@/modules/website-audit/website-audit.service"
import { createWebsiteAuditSchema } from "@/lib/validation"
import {
  createErrorResponse,
  createSuccessResponse,
  validateRequest,
} from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  try {
    const audits = await listWebsiteAudits(auth.user.id)
    return createSuccessResponse({ audits }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list website audits"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

    const validation = await validateRequest(createWebsiteAuditSchema, request)
  if (!validation.success) return validation.error

  try {
    const audit = await createWebsiteAudit(auth.user.id, {
      business_id: validation.data.business_id,
      lead_id: validation.data.lead_id,
      url: validation.data.url || "",
    })
    return createSuccessResponse({ audit }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create website audit"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
