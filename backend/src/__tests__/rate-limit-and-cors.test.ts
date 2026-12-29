import { describe, it, expect } from "vitest"
import { NextRequest } from "next/server"
import { applyCorsHeaders, handleCorsPreflight } from "@/middleware/cors"
import { checkRateLimit } from "@/middleware/rate-limit"

describe("CORS and Rate Limiting Middleware", () => {
  it("applies CORS headers for allowed frontend origin and handles OPTIONS preflight", () => {
    const req = new NextRequest("http://localhost:4000/api/v1/leads", {
      method: "OPTIONS",
      headers: { origin: "http://localhost:3000" },
    })

    const preflight = handleCorsPreflight(req)
    expect(preflight.status).toBe(204)
    expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:3000",
    )
    expect(preflight.headers.get("Access-Control-Allow-Credentials")).toBe("true")

    const blockedReq = new NextRequest("http://localhost:4000/api/v1/leads", {
      headers: { origin: "https://untrusted.example.com" },
    })
    const res = applyCorsHeaders(new Response("ok") as any, blockedReq)
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeNull()
  })

  it("allows local frontend origins on non-default ports", () => {
    const req = new NextRequest("http://localhost:4000/api/v1/leads", {
      headers: { origin: "http://localhost:3001" },
    })

    const res = applyCorsHeaders(new Response("ok") as any, req)
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(
      "http://localhost:3001",
    )
  })

  it("enforces per-IP discovery rate limits", () => {
    const testIp = `10.0.0.${Math.floor(Math.random() * 200) + 1}`
    let lastAllowed = true
    for (let i = 0; i < 21; i++) {
      const result = checkRateLimit(testIp, "/api/v1/businesses/discover")
      lastAllowed = result.allowed
    }
    expect(lastAllowed).toBe(false)
  })
})
