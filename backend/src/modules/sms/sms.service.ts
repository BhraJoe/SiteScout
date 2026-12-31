import { getSupabaseAdmin } from "@/lib/supabase"
import type { SmsMessage } from "@/types"

export interface CreateSmsMessageInput {
  lead_id: string
  phone: string
  message: string
}

export async function createSmsMessage(
  userId: string,
  input: CreateSmsMessageInput,
): Promise<SmsMessage> {
  const admin = getSupabaseAdmin()

  const { data: created, error } = await admin
    .from("sms_messages")
    .insert({
      lead_id: input.lead_id,
      user_id: userId,
      phone: input.phone,
      message: input.message,
      status: "queued",
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create SMS message")
  }

  return created as SmsMessage
}

export async function listSmsMessages(userId: string): Promise<SmsMessage[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("sms_messages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as SmsMessage[]
}

export async function getSmsMessageById(
  smsId: string,
  userId: string,
): Promise<SmsMessage | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("sms_messages")
    .select("*")
    .eq("id", smsId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as SmsMessage
}

export async function markSmsSent(
  smsId: string,
  userId: string,
  providerMessageId?: string | null,
): Promise<SmsMessage | null> {
  const admin = getSupabaseAdmin()
  const { data: updated, error } = await admin
    .from("sms_messages")
    .update({
      status: "sent",
      provider_message_id: providerMessageId ?? null,
      sent_at: new Date().toISOString(),
    })
    .eq("id", smsId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as SmsMessage
}

export async function deleteSmsMessage(
  smsId: string,
  userId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from("sms_messages")
    .delete()
    .eq("id", smsId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}
