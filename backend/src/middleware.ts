import { NextResponse, type NextRequest } from "next/server"
import { applyCorsHeaders, handleCorsPreflight } from "@/middleware/cors"
import { checkRateLimit } from "@/middleware/rate-limit"

export async function middleware(request: NextRequest) {
  if (request.method === "OPTIONS") {
    return handleCorsPreflight(request)
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1"

  const rateResult = checkRateLimit(ip, request.nextUrl.pathname)
  if (!rateResult.allowed) {
    const limited = NextResponse.json(
      {
        success: false,
        error: {
          message: "Rate limit exceeded. Please wait before trying again.",
          code: "RATE_LIMITED",
        },
      },
      { status: 429 },
    )
    limited.headers.set("X-RateLimit-Limit", String(rateResult.limit))
    limited.headers.set("X-RateLimit-Remaining", "0")
    limited.headers.set("Retry-After", String(Math.ceil((rateResult.resetAt - Date.now()) / 1000)))
    return applyCorsHeaders(limited, request)
  }

  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })
  response.headers.set("X-RateLimit-Limit", String(rateResult.limit))
  response.headers.set("X-RateLimit-Remaining", String(rateResult.remaining))
  return applyCorsHeaders(response, request)
}

export const config = {
  matcher: "/api/v1/:path*",
}
