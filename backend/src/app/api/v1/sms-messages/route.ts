import type { NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import {
  createSmsMessage,
  listSmsMessages,
} from "@/modules/sms/sms.service"
import { createSmsSchema } from "@/lib/validation"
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
    const messages = await listSmsMessages(auth.user.id)
    return createSuccessResponse({ messages }, 200, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to list SMS messages"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const validation = await validateRequest(createSmsSchema, request)
  if (!validation.success) return validation.error

  try {
    const message = await createSmsMessage(auth.user.id, validation.data)
    return createSuccessResponse({ message }, 201, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create SMS message"
    return createErrorResponse(message, 500, "DATABASE_ERROR", request)
  }
}
