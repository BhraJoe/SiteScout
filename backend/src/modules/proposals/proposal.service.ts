import { getSupabaseAdmin } from "@/lib/supabase"
import type { ProposalTemplate } from "@/types"

export interface CreateProposalTemplateInput {
  name: string
  title?: string
  price_tier?: "starter" | "growth" | "enterprise"
  price_amount?: number
  currency?: string
  timeline_days?: number
  includes_seo?: boolean
  includes_hosting?: boolean
  includes_maintenance?: boolean
  content_blocks?: Array<{ type: string; title: string; content: string }>
  is_default?: boolean
}

export interface UpdateProposalTemplateInput extends Partial<CreateProposalTemplateInput> {}

export async function listProposalTemplates(userId: string): Promise<ProposalTemplate[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("proposal_templates")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as ProposalTemplate[]
}

export async function getProposalTemplateById(
  templateId: string,
  userId: string,
): Promise<ProposalTemplate | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("proposal_templates")
    .select("*")
    .eq("id", templateId)
    .eq("user_id", userId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as ProposalTemplate
}

export async function createProposalTemplate(
  userId: string,
  input: CreateProposalTemplateInput,
): Promise<ProposalTemplate> {
  const admin = getSupabaseAdmin()

  // If setting as default, unset other defaults for this user
  if (input.is_default) {
    await admin
      .from("proposal_templates")
      .update({ is_default: false })
      .eq("user_id", userId)
  }

  const { data: created, error } = await admin
    .from("proposal_templates")
    .insert({
      user_id: userId,
      name: input.name,
      title: input.title || "Website Development Proposal",
      price_tier: input.price_tier || "starter",
      price_amount: input.price_amount ?? 500,
      currency: input.currency || "USD",
      timeline_days: input.timeline_days ?? 14,
      includes_seo: input.includes_seo ?? true,
      includes_hosting: input.includes_hosting ?? true,
      includes_maintenance: input.includes_maintenance ?? false,
      content_blocks: input.content_blocks || [],
      is_default: input.is_default || false,
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create proposal template")
  }

  return created as ProposalTemplate
}

export async function updateProposalTemplate(
  templateId: string,
  userId: string,
  input: UpdateProposalTemplateInput,
): Promise<ProposalTemplate | null> {
  const admin = getSupabaseAdmin()

  if (input.is_default) {
    await admin
      .from("proposal_templates")
      .update({ is_default: false })
      .eq("user_id", userId)
  }

  const { data: updated, error } = await admin
    .from("proposal_templates")
    .update(input)
    .eq("id", templateId)
    .eq("user_id", userId)
    .select()
    .single()

  if (error || !updated) return null
  return updated as ProposalTemplate
}

export async function deleteProposalTemplate(
  templateId: string,
  userId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()
  const { error } = await admin
    .from("proposal_templates")
    .delete()
    .eq("id", templateId)
    .eq("user_id", userId)

  if (error) throw new Error(error.message)
  return true
}

export async function getDefaultProposalTemplate(
  userId: string,
): Promise<ProposalTemplate | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("proposal_templates")
    .select("*")
    .eq("user_id", userId)
    .eq("is_default", true)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null
  return data as ProposalTemplate
}
