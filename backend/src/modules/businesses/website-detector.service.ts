import { SOCIAL_MEDIA_DOMAINS } from "@/config/constants"
import type { WebsiteCheckDetails, WebsiteStatus } from "@/types"

export interface WebsiteDetectionResult {
  status: WebsiteStatus
  normalizedUrl: string | null
  socialLinks: Record<string, string>
  details: WebsiteCheckDetails
}

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const parsed = new URL(candidate)
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return null
    }
    return parsed.toString()
  } catch {
    return null
  }
}

function detectSocialDomain(hostname: string): string | null {
  const lower = hostname.toLowerCase().replace(/^www\./, "")
  for (const domain of SOCIAL_MEDIA_DOMAINS) {
    if (lower === domain || lower.endsWith(`.${domain}`)) {
      return domain
    }
  }
  return null
}

/**
 * Classifies a business URL at discovery time without assuming a missing field
 * proves the business has no website (classified as `needs_verification` until verified).
 */
export function classifyInitialWebsiteUrl(
  rawUrl?: string | null,
): WebsiteDetectionResult {
  const now = new Date().toISOString()

  if (!rawUrl || !rawUrl.trim()) {
    return {
      status: "needs_verification",
      normalizedUrl: null,
      socialLinks: {},
      details: {
        url: null,
        isSocialOnly: false,
        httpStatus: null,
        reachable: false,
        reason:
          "No website URL was returned by the discovery source. Missing fields do not prove no website exists; verification is required.",
        checkedAt: now,
      },
    }
  }

  const normalized = normalizeUrl(rawUrl)
  if (!normalized) {
    return {
      status: "needs_verification",
      normalizedUrl: null,
      socialLinks: {},
      details: {
        url: rawUrl,
        isSocialOnly: false,
        httpStatus: null,
        reachable: false,
        reason: "Returned URL format is invalid and requires manual verification.",
        checkedAt: now,
      },
    }
  }

  const parsed = new URL(normalized)
  const socialDomain = detectSocialDomain(parsed.hostname)
  if (socialDomain) {
    return {
      status: "needs_verification",
      normalizedUrl: normalized,
      socialLinks: { [socialDomain]: normalized },
      details: {
        url: normalized,
        isSocialOnly: true,
        httpStatus: null,
        reachable: false,
        reason: `Listed link points to social media (${socialDomain}) rather than a standalone business website.`,
        checkedAt: now,
      },
    }
  }

  return {
    status: "needs_verification",
    normalizedUrl: normalized,
    socialLinks: {},
    details: {
      url: normalized,
      isSocialOnly: false,
      httpStatus: null,
      reachable: false,
      reason: "Website URL found; HTTP availability check pending verification.",
      checkedAt: now,
    },
  }
}

/**
 * Actively checks website reachability via HTTP HEAD with GET fallback.
 * Never bypasses anti-bot protections; treats blocked/uncertain checks safely.
 */
export async function verifyBusinessWebsite(
  rawUrl?: string | null,
  options?: { confirmNoWebsiteIfEmpty?: boolean; timeoutMs?: number },
): Promise<WebsiteDetectionResult> {
  const now = new Date().toISOString()
  const timeoutMs = options?.timeoutMs ?? 8000

  if (!rawUrl || !rawUrl.trim()) {
    return {
      status: options?.confirmNoWebsiteIfEmpty ? "no_website" : "needs_verification",
      normalizedUrl: null,
      socialLinks: {},
      details: {
        url: null,
        isSocialOnly: false,
        httpStatus: null,
        reachable: false,
        reason: options?.confirmNoWebsiteIfEmpty
          ? "No website URL is listed for this business."
          : "No website URL provided. Confirm manually before marking as No Website Listed.",
        checkedAt: now,
      },
    }
  }

  const normalized = normalizeUrl(rawUrl)
  if (!normalized) {
    return {
      status: "website_unavailable",
      normalizedUrl: null,
      socialLinks: {},
      details: {
        url: rawUrl,
        isSocialOnly: false,
        httpStatus: null,
        reachable: false,
        reason: "The provided URL is malformed and cannot be reached.",
        checkedAt: now,
      },
    }
  }

  const parsed = new URL(normalized)
  const socialDomain = detectSocialDomain(parsed.hostname)
  if (socialDomain) {
    return {
      status: "no_website",
      normalizedUrl: normalized,
      socialLinks: { [socialDomain]: normalized },
      details: {
        url: normalized,
        isSocialOnly: true,
        httpStatus: null,
        reachable: false,
        reason: `Only a social media profile (${socialDomain}) was provided; no standalone website was found.`,
        checkedAt: now,
      },
    }
  }

  const tryFetch = async (method: "HEAD" | "GET") => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      return await fetch(normalized, {
        method,
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "SiteScout-Verifier/1.0 (+https://sitescout.app)",
        },
      })
    } finally {
      clearTimeout(timer)
    }
  }

  try {
    let response = await tryFetch("HEAD")
    if (response.status === 405 || response.status === 501 || response.status === 403) {
      response = await tryFetch("GET")
    }

    if (response.status >= 200 && response.status < 400) {
      return {
        status: "website_found",
        normalizedUrl: normalized,
        socialLinks: {},
        details: {
          url: normalized,
          isSocialOnly: false,
          httpStatus: response.status,
          reachable: true,
          reason: `Website responded with HTTP ${response.status}.`,
          checkedAt: now,
        },
      }
    }

    if (response.status === 403 || response.status === 429) {
      return {
        status: "needs_verification",
        normalizedUrl: normalized,
        socialLinks: {},
        details: {
          url: normalized,
          isSocialOnly: false,
          httpStatus: response.status,
          reachable: false,
          reason: `Website returned HTTP ${response.status} (automated check restricted); manual verification recommended.`,
          checkedAt: now,
        },
      }
    }

    return {
      status: "website_unavailable",
      normalizedUrl: normalized,
      socialLinks: {},
      details: {
        url: normalized,
        isSocialOnly: false,
        httpStatus: response.status,
        reachable: false,
        reason: `Website returned HTTP ${response.status} and appears unavailable.`,
        checkedAt: now,
      },
    }
  } catch (error: unknown) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "Connection timed out while checking website."
        : "Website host did not respond or could not be reached."

    return {
      status: "website_unavailable",
      normalizedUrl: normalized,
      socialLinks: {},
      details: {
        url: normalized,
        isSocialOnly: false,
        httpStatus: null,
        reachable: false,
        reason: message,
        checkedAt: now,
      },
    }
  }
}
