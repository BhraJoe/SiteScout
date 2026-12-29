interface RateLimitEntry {
  count: number
  resetTime: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()
const RATE_LIMIT_WINDOW_MS = 60 * 1000 // 1 minute
const DEFAULT_LIMIT = 120
const DISCOVERY_LIMIT = 20

export interface RateLimitResult {
  allowed: boolean
  limit: number
  remaining: number
  resetAt: number
}

export function checkRateLimit(ip: string, pathname: string): RateLimitResult {
  const isDiscovery = pathname.includes("/businesses/discover")
  const limit = isDiscovery ? DISCOVERY_LIMIT : DEFAULT_LIMIT
  const bucket = isDiscovery ? "discover" : "api"
  const key = `${ip}:${bucket}`
  const now = Date.now()

  // Lazy pruning when store grows
  if (rateLimitStore.size > 5000) {
    for (const [k, v] of rateLimitStore.entries()) {
      if (now > v.resetTime) rateLimitStore.delete(k)
    }
  }

  const entry = rateLimitStore.get(key)
  if (!entry || now > entry.resetTime) {
    const resetTime = now + RATE_LIMIT_WINDOW_MS
    rateLimitStore.set(key, { count: 1, resetTime })
    return { allowed: true, limit, remaining: limit - 1, resetAt: resetTime }
  }

  if (entry.count >= limit) {
    return { allowed: false, limit, remaining: 0, resetAt: entry.resetTime }
  }

  entry.count += 1
  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - entry.count),
    resetAt: entry.resetTime,
  }
}
