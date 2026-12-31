import { getSupabaseAdmin } from "@/lib/supabase"
import type { OutreachEmail } from "@/types"

export interface CreateOutreachEmailInput {
  lead_id: string
  subject: string
  body: string
  channel?: "email" | "whatsapp" | "sms"
}

export async function createOutreachEmail(
  userId: string,
  input: CreateOutreachEmailInput,
): Promise<OutreachEmail> {
  const admin = getSupabaseAdmin()

  const { data: created, error } = await admin
    .from("outreach_emails")
    .insert({
      lead_id: input.lead_id,
      user_id: userId,
      subject: input.subject,
      body: input.body,
      channel: input.channel || "email",
      status: "draft",
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create outreach email")
  }

  return created as OutreachEmail
}

export async function listOutreachEmails(userId: string): Promise<OutreachEmail[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("outreach_emails")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as OutreachEmail[]
}

export async function getOutreachEmailById(
  emailId: string,
  userId: string,
): Promise<OutreachEmail | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("outreach_emails")
    .select("*")
    .eq("id", emailId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as OutreachEmail
}

export async function markOutreachEmailSent(
  emailId: string,
  userId: string,
): Promise<OutreachEmail | null> {
  const admin = getSupabaseAdmin()
  const { data: updated, error } = await admin
    .from("outreach_emails")
    .update({
      status: "sent",
      sent_at: new Date().toISOString(),
    })
    .eq("id", emailId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as OutreachEmail
}

export async function deleteOutreachEmail(
  emailId: string,
  userId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from("outreach_emails")
    .delete()
    .eq("id", emailId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}
