import { NextResponse, type NextRequest } from "next/server"
import { getAllowedOrigins } from "@/config/env"

export function resolveAllowedOrigin(request: NextRequest): string | null {
  const origin = request.headers.get("origin")
  if (!origin) return null

  const allowed = getAllowedOrigins()
  if (allowed.includes("*") || allowed.includes(origin)) {
    return origin
  }

  try {
    const hostname = new URL(origin).hostname
    if (hostname === "localhost" || hostname === "127.0.0.1") {
      return origin
    }
  } catch {
    // Invalid origins are rejected by the checks below.
  }

  return null
}

export function applyCorsHeaders(
  response: NextResponse,
  request: NextRequest,
): NextResponse {
  const allowedOrigin = resolveAllowedOrigin(request)
  if (allowedOrigin) {
    response.headers.set("Access-Control-Allow-Origin", allowedOrigin)
    response.headers.set("Vary", "Origin")
  }
  response.headers.set("Access-Control-Allow-Credentials", "true")
  response.headers.set(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  )
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-Requested-With",
  )
  response.headers.set("Access-Control-Max-Age", "86400")
  return response
}

export function handleCorsPreflight(request: NextRequest): NextResponse {
  const response = new NextResponse(null, { status: 204 })
  return applyCorsHeaders(response, request)
}
