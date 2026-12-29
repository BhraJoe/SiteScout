"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Shield, Globe, RefreshCw, CheckCircle2, AlertTriangle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { getSupabaseBrowserClient } from "@/lib/supabase"
import { authService, integrationService } from "@/services/api"
import type { DiscoverySourceStatus } from "@/types"

const profileSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required"),
  country: z.string().trim().min(1, "Country is required"),
})

const passwordSchema = z
  .object({
    new_password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z.string().min(6, "Please confirm your new password"),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  })

type ProfileValues = z.infer<typeof profileSchema>
type PasswordValues = z.infer<typeof passwordSchema>

export default function SettingsPage() {
  const [email, setEmail] = useState("")
  const [profileMsg, setProfileMsg] = useState<string | null>(null)
  const [profileErr, setProfileErr] = useState<string | null>(null)
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null)
  const [passwordErr, setPasswordErr] = useState<string | null>(null)

  const [sources, setSources] = useState<DiscoverySourceStatus[]>([])
  const [health, setHealth] = useState<{
    status: string
    timestamp: string
    services: { supabase: boolean; google_places: boolean }
  } | null>(null)
  const [checkingIntegrations, setCheckingIntegrations] = useState(false)

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: "", country: "Ghana" },
  })

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { new_password: "", confirm_password: "" },
  })

  const loadSettings = async () => {
    try {
      const res = await authService.getProfile()
      setEmail(res.profile.email)
      profileForm.reset({
        full_name: res.profile.full_name || "",
        country: res.profile.country || "Ghana",
      })
    } catch {
      // handled silently
    }
  }

  const checkIntegrations = async () => {
    setCheckingIntegrations(true)
    try {
      const [dirRes, healthRes] = await Promise.all([
        integrationService.directoryStatus(),
        integrationService.healthCheck(),
      ])
      setSources(dirRes.sources || [])
      setHealth(healthRes)
    } catch {
      // handled silently
    } finally {
      setCheckingIntegrations(false)
    }
  }

  useEffect(() => {
    loadSettings()
    checkIntegrations()
  }, [])

  const onSaveProfile = async (values: ProfileValues) => {
    setProfileMsg(null)
    setProfileErr(null)
    try {
      await authService.updateProfile(values)
      setProfileMsg("Profile updated successfully.")
    } catch (err: unknown) {
      setProfileErr(err instanceof Error ? err.message : "Failed to update profile")
    }
  }

  const onChangePassword = async (values: PasswordValues) => {
    setPasswordMsg(null)
    setPasswordErr(null)
    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setPasswordErr("Supabase client is not configured.")
      return
    }

    const { error } = await supabase.auth.updateUser({
      password: values.new_password,
    })

    if (error) {
      setPasswordErr(error.message)
      return
    }

    passwordForm.reset()
    setPasswordMsg("Password updated successfully.")
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage your profile, account security, and backend integration status.
        </p>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Profile Management</CardTitle>
          <CardDescription>Update your personal details and default market.</CardDescription>
        </CardHeader>
        <CardContent>
          {profileMsg && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {profileErr}
            </div>
          )}
          <form onSubmit={profileForm.handleSubmit(onSaveProfile)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="full_name">Full Name</Label>
                <Input id="full_name" {...profileForm.register("full_name")} />
                {profileForm.formState.errors.full_name && (
                  <p className="text-xs text-destructive">
                    {profileForm.formState.errors.full_name.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={email} readOnly className="bg-muted" />
              </div>
            </div>
            <div className="space-y-1.5 max-w-sm">
              <Label htmlFor="country">Default Country</Label>
              <Input id="country" {...profileForm.register("country")} />
            </div>
            <Button type="submit" disabled={profileForm.formState.isSubmitting}>
              {profileForm.formState.isSubmitting ? "Saving..." : "Save Profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Password Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Password &amp; Security</CardTitle>
          <CardDescription>Change your Supabase authentication password.</CardDescription>
        </CardHeader>
        <CardContent>
          {passwordMsg && (
            <div className="mb-4 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
              {passwordMsg}
            </div>
          )}
          {passwordErr && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {passwordErr}
            </div>
          )}
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="new_password">New Password</Label>
                <Input
                  id="new_password"
                  type="password"
                  placeholder="••••••••"
                  {...passwordForm.register("new_password")}
                />
                {passwordForm.formState.errors.new_password && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.new_password.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm_password">Confirm New Password</Label>
                <Input
                  id="confirm_password"
                  type="password"
                  placeholder="••••••••"
                  {...passwordForm.register("confirm_password")}
                />
                {passwordForm.formState.errors.confirm_password && (
                  <p className="text-xs text-destructive">
                    {passwordForm.formState.errors.confirm_password.message}
                  </p>
                )}
              </div>
            </div>
            <Button
              type="submit"
              variant="outline"
              disabled={passwordForm.formState.isSubmitting}
            >
              {passwordForm.formState.isSubmitting ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Separator />

      {/* Integrations & Security */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg">API Integrations &amp; System Health</CardTitle>
            <CardDescription>
              Discovery source availability reported securely by the backend API.
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="small"
            onClick={checkIntegrations}
            disabled={checkingIntegrations}
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${checkingIntegrations ? "animate-spin" : ""}`} />
            Check Status
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {health && (
            <div className="flex items-center justify-between rounded-lg bg-muted p-3 border border-border text-sm">
              <div className="flex items-center gap-2">
                {health.status === "healthy" ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                )}
                <span className="font-medium">Backend API Status: {health.status}</span>
              </div>
              <span className="text-xs text-muted-foreground">
                Supabase: {health.services.supabase ? "Connected" : "Unconfigured"}
              </span>
            </div>
          )}

          <div className="space-y-3">
            {sources.map((src) => (
              <div
                key={src.name}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border p-3.5"
              >
                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{src.name}</p>
                    <p className="text-xs text-muted-foreground">{src.message}</p>
                  </div>
                </div>
                <Badge variant={src.available ? "success" : "warning"}>
                  {src.available ? "Configured" : "Unavailable"}
                </Badge>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            <Shield className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
            <p>
              All API secrets (such as <code className="font-mono">GOOGLE_PLACES_API_KEY</code> and{" "}
              <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>) are stored strictly in
              backend environment variables and are never exposed to the browser.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
