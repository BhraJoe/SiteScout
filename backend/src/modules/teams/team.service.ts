import { getSupabaseAdmin } from "@/lib/supabase"
import type { Team, TeamMember } from "@/types"

export interface CreateTeamInput {
  name: string
  slug: string
  description?: string | null
}

export interface UpdateTeamInput {
  name?: string
  slug?: string
  description?: string | null
}

export interface AddTeamMemberInput {
  user_id: string
  role?: "owner" | "admin" | "member"
}

export async function listTeams(userId: string): Promise<Team[]> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("teams")
    .select(`
      *,
      team_members (
        id,
        user_id,
        role,
        joined_at
      )
    `)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)

  return (data || []) as Team[]
}

export async function getTeamById(teamId: string, userId: string): Promise<Team | null> {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from("teams")
    .select(`
      *,
      team_members (
        id,
        user_id,
        role,
        joined_at
      )
    `)
    .eq("id", teamId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  return data as Team
}

export async function createTeam(
  userId: string,
  input: CreateTeamInput,
): Promise<Team> {
  const admin = getSupabaseAdmin()

  const { data: created, error } = await admin
    .from("teams")
    .insert({
      name: input.name,
      slug: input.slug,
      owner_id: userId,
      description: input.description || null,
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to create team")
  }

  // Add owner as team member
  await admin.from("team_members").insert({
    team_id: created.id,
    user_id: userId,
    role: "owner",
  })

  return created as Team
}

export async function updateTeam(
  teamId: string,
  userId: string,
  input: UpdateTeamInput,
): Promise<Team | null> {
  const admin = getSupabaseAdmin()

  const { data: existing } = await admin
    .from("teams")
    .select("id, owner_id")
    .eq("id", teamId)
    .maybeSingle()

  if (!existing) return null
  if ((existing as { owner_id: string }).owner_id !== userId) {
    throw new Error("Only the team owner can update the team")
  }

  const { data: updated, error } = await admin
    .from("teams")
    .update(input)
    .eq("id", teamId)
    .select()
    .single()

  if (error || !updated) {
    throw new Error(error?.message || "Failed to update team")
  }

  return updated as Team
}

export async function deleteTeam(teamId: string, userId: string): Promise<boolean> {
  const admin = getSupabaseAdmin()

  const { data: existing } = await admin
    .from("teams")
    .select("id, owner_id")
    .eq("id", teamId)
    .maybeSingle()

  if (!existing) return false
  if ((existing as { owner_id: string }).owner_id !== userId) {
    throw new Error("Only the team owner can delete the team")
  }

  const { error } = await admin.from("teams").delete().eq("id", teamId)
  if (error) throw new Error(error.message)
  return true
}

export async function listTeamMembers(teamId: string, userId: string): Promise<TeamMember[]> {
  const admin = getSupabaseAdmin()

  // Verify user is a member
  const { data: membership } = await admin
    .from("team_members")
    .select("id")
    .eq("team_id", teamId)
    .eq("user_id", userId)
    .maybeSingle()

  if (!membership) return []

  const { data, error } = await admin
    .from("team_members")
    .select("*")
    .eq("team_id", teamId)
    .order("role", { ascending: true })

  if (error) throw new Error(error.message)
  return (data || []) as TeamMember[]
}

export async function addTeamMember(
  teamId: string,
  userId: string,
  input: AddTeamMemberInput,
): Promise<TeamMember> {
  const admin = getSupabaseAdmin()

  // Verify caller is owner
  const { data: team } = await admin
    .from("teams")
    .select("owner_id")
    .eq("id", teamId)
    .maybeSingle()

  if (!team) throw new Error("Team not found")
  if ((team as { owner_id: string }).owner_id !== userId) {
    throw new Error("Only the team owner can add members")
  }

  const { data: created, error } = await admin
    .from("team_members")
    .insert({
      team_id: teamId,
      user_id: input.user_id,
      role: input.role || "member",
    })
    .select()
    .single()

  if (error || !created) {
    throw new Error(error?.message || "Failed to add team member")
  }

  return created as TeamMember
}

export async function removeTeamMember(
  teamId: string,
  userId: string,
  targetUserId: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin()

  const { data: team } = await admin
    .from("teams")
    .select("owner_id")
    .eq("id", teamId)
    .maybeSingle()

  if (!team) return false
  if ((team as { owner_id: string }).owner_id !== userId) {
    throw new Error("Only the team owner can remove members")
  }

  const { error } = await admin
    .from("team_members")
    .delete()
    .eq("team_id", teamId)
    .eq("user_id", targetUserId)

  if (error) throw new Error(error.message)
  return true
}

export async function getUserTeams(userId: string): Promise<Team[]> {
  const admin = getSupabaseAdmin()

  const { data: memberships } = await admin
    .from("team_members")
    .select("team_id")
    .eq("user_id", userId)

  if (!memberships || memberships.length === 0) return []

  const teamIds = memberships.map((m) => m.team_id)

  const { data, error } = await admin
    .from("teams")
    .select("*")
    .filter("id", "in", `(${teamIds.map(() => "?").join(",")})`)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []) as Team[]
}
