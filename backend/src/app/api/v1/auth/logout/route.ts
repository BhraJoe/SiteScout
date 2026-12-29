import type { NextRequest } from "next/server"
import { createSuccessResponse } from "@/lib/api-response"

export async function POST(request: NextRequest) {
  return createSuccessResponse({ message: "Logged out" }, 200, request)
}
