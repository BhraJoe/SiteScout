import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  createScheduledJob,
  listScheduledJobs,
} from "@/modules/scheduled-discovery/scheduled-discovery.service"
import { createScheduledJobSchema } from "@/lib/validation"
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
    const jobs = await listScheduledJobs(auth.user.id)
    return createSuccessResponse({ jobs }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list scheduled jobs"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(createScheduledJobSchema, request)
  if (!validation.success) return validation.error

  try {
    const job = await createScheduledJob(auth.user.id, validation.data)
    return createSuccessResponse({ job }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create scheduled job"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
