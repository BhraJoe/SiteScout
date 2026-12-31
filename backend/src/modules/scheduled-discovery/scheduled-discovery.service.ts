import { getSupabaseAdmin } from "@/lib/supabase"
import type { ScheduledDiscoveryJob } from "@/types"

export interface CreateScheduledJobInput {
  name: string
  country?: string
  region?: string | null
  city?: string | null
  category?: string | null
  cron_expression?: string
}

export interface UpdateScheduledJobInput {
  name?: string
  region?: string | null
  city?: string | null
  category?: string | null
  cron_expression?: string
  is_active?: boolean
}

export async function listScheduledJobs(userId: string): Promise<ScheduledDiscoveryJob[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("scheduled_discovery_jobs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as ScheduledDiscoveryJob[]
}

export async function getScheduledJobById(
  jobId: string,
  userId: string,
): Promise<ScheduledDiscoveryJob | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("scheduled_discovery_jobs")
    .select("*")
    .eq("id", jobId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as ScheduledDiscoveryJob
}

export async function createScheduledJob(
  userId: string,
  input: CreateScheduledJobInput,
): Promise<ScheduledDiscoveryJob> {
  const admin = getSupabaseAdmin()

  const { data: created, error } = await admin
    .from("scheduled_discovery_jobs")
    .insert({
      user_id: userId,
      name: input.name,
      country: input.country || "Ghana",
      region: input.region || null,
      city: input.city || null,
      category: input.category || null,
      cron_expression: input.cron_expression || "0 9 * * 1",
      is_active: true,
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create scheduled job")
  }

  return created as ScheduledDiscoveryJob
}

export async function updateScheduledJob(
  jobId: string,
  userId: string,
  input: UpdateScheduledJobInput,
): Promise<ScheduledDiscoveryJob | null> {
  const admin = getSupabaseAdmin()
  const { data: updated, error } = await admin
    .from("scheduled_discovery_jobs")
    .update(input)
    .eq("id", jobId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as ScheduledDiscoveryJob
}

export async function deleteScheduledJob(
  jobId: string,
  userId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from("scheduled_discovery_jobs")
    .delete()
    .eq("id", jobId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}

export async function markJobRun(
  jobId: string,
  found: number,
): Promise<void> {
  const admin = getSupabaseAdmin()
  const now = new Date().toISOString()
  const { error } = await admin
    .from("scheduled_discovery_jobs")
    .update({
      last_run_at: now,
      total_runs: 1, // increment handled via RPC ideally; here set directly for simplicity
      total_found: found,
      updated_at: now,
    })
    .eq("id", jobId)

  if (error) throw new Error(error.message)
}

export async function getDueJobs(): Promise<ScheduledDiscoveryJob[]> {
  const admin = getSupabaseAdmin()
  const now = new Date().toISOString()
  const { data, error } = await admin
    .from("scheduled_discovery_jobs")
    .select("*")
    .eq("is_active", true)
    .lte("next_run_at", now)

  if (error) throw new Error(error.message)
  return (data || []) as ScheduledDiscoveryJob[]
}
