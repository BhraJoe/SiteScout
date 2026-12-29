"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { authService } from "@/services/api"
import type { Profile } from "@/types"

export function useAuth(options?: { redirectIfUnauthenticated?: boolean }) {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [email, setEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadSession = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setLoading(false)
      if (options?.redirectIfUnauthenticated) {
        router.replace("/login")
      }
      return
    }

    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      setProfile(null)
      setEmail(null)
      setLoading(false)
      if (options?.redirectIfUnauthenticated) {
        router.replace("/login")
      }
      return
    }

    setEmail(data.session.user.email || null)
    try {
      const res = await authService.getProfile()
      setProfile(res.profile)
    } catch {
      setProfile({
        id: data.session.user.id,
        email: data.session.user.email || "",
        full_name:
          (data.session.user.user_metadata?.full_name as string) || null,
        country: "Ghana",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
    } finally {
      setLoading(false)
    }
  }, [options?.redirectIfUnauthenticated, router])

  useEffect(() => {
    loadSession()

    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && options?.redirectIfUnauthenticated) {
        setProfile(null)
        setEmail(null)
        router.replace("/login")
      } else if (session) {
        setEmail(session.user.email || null)
      }
    })

    return () => {
      listener.subscription.unsubscribe()
    }
  }, [loadSession, options?.redirectIfUnauthenticated, router])

  const logout = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()
    try {
      await authService.logout().catch(() => {})
      if (supabase) {
        await supabase.auth.signOut()
      }
    } finally {
      setProfile(null)
      setEmail(null)
      router.replace("/login")
    }
  }, [router])

  return {
    profile,
    email,
    loading,
    refreshProfile: loadSession,
    logout,
  }
}
