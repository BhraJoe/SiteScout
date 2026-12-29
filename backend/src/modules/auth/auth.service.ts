import type { NextRequest } from "next/server"
import { createServerClient, type CookieOptions } from "@supabase/ssr"
import type { User } from "@supabase/supabase-js"
import { getSupabaseAnonKey, getSupabaseUrl } from "@/config/env"
import { getSupabaseAdmin } from "@/lib/supabase"
import type { Profile } from "@/types"

export interface AuthenticatedContext {
  user: User
}

/**
 * Extracts and verifies the authenticated Supabase user from either:
 * 1. `Authorization: Bearer <access_token>` header (preferred for cross-origin REST calls)
 * 2. Supabase SSR auth cookies
 */
export async function authenticateRequest(
  request: NextRequest,
): Promise<AuthenticatedContext | null> {
  const authHeader = request.headers.get("authorization")
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim()
    if (token) {
      const admin = getSupabaseAdmin()
      const { data, error } = await admin.auth.getUser(token)
      if (!error && data.user) {
        return { user: data.user }
      }
    }
  }

  const supabaseUrl = getSupabaseUrl()
  const anonKey = getSupabaseAnonKey()
  if (!supabaseUrl || !anonKey) {
    return null
  }

  const supabase = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      get(name: string) {
        return request.cookies.get(name)?.value
      },
      set(_name: string, _value: string, _options: CookieOptions) {},
      remove(_name: string, _options: CookieOptions) {},
    },
  })

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return null
  }

  return { user: data.user }
}

/**
 * Fetches the user's profile or creates a default row if the trigger was not yet run.
 */
export async function getOrCreateProfile(user: User): Promise<Profile> {
  const admin = getSupabaseAdmin()

  const { data: existing, error } = await admin
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle()

  if (!error && existing) {
    return existing as Profile
  }

  const fullName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : null
  const country =
    typeof user.user_metadata?.country === "string"
      ? user.user_metadata.country
      : "Ghana"

  const { data: created, error: insertError } = await admin
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email || "",
        full_name: fullName,
        country,
      },
      { onConflict: "id" },
    )
    .select()
    .single()

  if (insertError || !created) {
    throw new Error(insertError?.message || "Failed to load user profile")
  }

  return created as Profile
}

export async function updateUserProfile(
  userId: string,
  updates: { full_name?: string; country?: string; avatar_url?: string },
): Promise<Profile> {
  const admin = getSupabaseAdmin()

  const payload: Record<string, string | null> = {}
  if (updates.full_name !== undefined) payload.full_name = updates.full_name
  if (updates.country !== undefined) payload.country = updates.country
  if (updates.avatar_url !== undefined) {
    payload.avatar_url = updates.avatar_url || null
  }

  const { data, error } = await admin
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select()
    .single()

  if (error || !data) {
    throw new Error(error?.message || "Failed to update profile")
  }

  return data as Profile
}
