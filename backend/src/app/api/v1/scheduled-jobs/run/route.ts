import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  getDueJobs,
  markJobRun,
} from "@/modules/scheduled-discovery/scheduled-discovery.service"
import { discoverBusinesses } from "@/modules/discovery/discovery.service"
import {
  createErrorResponse,
  createSuccessResponse,
} from "@/lib/api-response"

/**
 * Cron endpoint for running scheduled auto-discovery jobs.
 * To protect this endpoint, configure a cron secret in backend/.env (CRON_SECRET)
 * and send it as the `Authorization: Bearer <CRON_SECRET>` header.
 */
export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  try {
    const dueJobs = await getDueJobs()
    const results: Array<{ jobId: string; found: number; error?: string }> = []

    for (const job of dueJobs) {
      try {
        const result = await discoverBusinesses({
          userId: auth.user.id,
          country: job.country,
          region: job.region ?? undefined,
          city: job.city ?? undefined,
          category: job.category ?? undefined,
          limit: 20,
        })

        await markJobRun(job.id, result.businesses.length)

        results.push({ jobId: job.id, found: result.businesses.length })
      } catch (err: unknown) {
        results.push({
          jobId: job.id,
          found: 0,
          error: err instanceof Error ? err.message : "Discovery failed",
        })
      }
    }

    return createSuccessResponse({ results }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to run scheduled jobs"
    return createErrorResponse(message, 500, "CRON_ERROR", request)
  }
}
