"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, RefreshCw, Users as UsersIcon, Shield, Mail } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"
import { teamService } from "@/services/api"
import type { Team, TeamMember } from "@/types"

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [teamName, setTeamName] = useState("")
  const [teamSlug, setTeamSlug] = useState("")
  const [teamDesc, setTeamDesc] = useState("")

  const [memberOpen, setMemberOpen] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null)
  const [members, setMembers] = useState<TeamMember[]>([])
  const [newMemberId, setNewMemberId] = useState("")
  const [newMemberRole, setNewMemberRole] = useState<"owner" | "admin" | "member">("member")

  const loadTeams = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await teamService.list()
      setTeams(res.teams || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load teams")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTeams()
  }, [loadTeams])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await teamService.create({ name: teamName, slug: teamSlug, description: teamDesc || undefined })
      setCreateOpen(false)
      setTeamName("")
      setTeamSlug("")
      setTeamDesc("")
      await loadTeams()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create team")
    }
  }

  const openMembers = (teamId: string) => {
    setSelectedTeamId(teamId)
    teamService.members.list(teamId).then((res) => setMembers(res.members || []))
    setMemberOpen(true)
  }

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTeamId) return
    try {
      await teamService.members.add(selectedTeamId, { user_id: newMemberId, role: newMemberRole })
      setNewMemberId("")
      setNewMemberRole("member")
      const res = await teamService.members.list(selectedTeamId)
      setMembers(res.members || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add team member")
    }
  }

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedTeamId || !window.confirm("Remove this team member?")) return
    try {
      await teamService.members.remove(selectedTeamId, memberId)
      const res = await teamService.members.list(selectedTeamId)
      setMembers(res.members || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove member")
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Teams
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Collaborate with teammates on leads and outreach.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Create Team
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {teams.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <UsersIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No teams yet. Create your first team to collaborate with teammates.
            </p>
          </div>
        ) : (
          teams.map((team) => (
            <Card key={team.id} className="overflow-hidden cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => openMembers(team.id)}>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                    {team.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <CardTitle className="text-sm font-medium">{team.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {team.team_members?.length || 0} member(s) &bull; {team.slug}
                    </CardDescription>
                  </div>
                </div>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {team.description && (
                  <p className="text-sm text-muted-foreground mb-3">{team.description}</p>
                )}
                <div className="flex items-center gap-2">
                  {team.team_members?.map((m) => (
                    <span
                      key={m.user_id}
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        m.role === "owner"
                          ? "bg-amber-100 text-amber-700"
                          : m.role === "admin"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {m.role}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Team"
        description="Create a team workspace to collaborate with teammates."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Team Name
            </label>
            <Input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="e.g. Acme Digital Agency"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Team Slug
            </label>
            <Input
              value={teamSlug}
              onChange={(e) => setTeamSlug(e.target.value)}
              placeholder="e.g. acme-agency"
              required
            />
            <p className="text-xs text-muted-foreground">
              Lowercase alphanumeric with hyphens. Used in team URLs.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Description (optional)
            </label>
            <Input
              value={teamDesc}
              onChange={(e) => setTeamDesc(e.target.value)}
              placeholder="Describe your team..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Team"}
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={memberOpen}
        onClose={() => { setMemberOpen(false); setSelectedTeamId(null) }}
        title="Team Members"
        description="Manage members in this team workspace."
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Add Member by User ID
            </label>
            <Input
              value={newMemberId}
              onChange={(e) => setNewMemberId(e.target.value)}
              placeholder="User ID (email or UUID)"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Role
            </label>
              <Select value={newMemberRole} onValueChange={(v) => setNewMemberRole(v as "owner" | "admin" | "member")}>
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="owner">Owner</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setMemberOpen(false)}>
              Close
            </Button>
            <Button
              type="button"
              onClick={handleAddMember}
              disabled={!selectedTeamId || !newMemberId}
            >
              Add Member
            </Button>
          </div>
          <div className="pt-4 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Current Members ({members.length})
            </p>
            <div className="space-y-2">
              {members.map((m) => (
                <div key={m.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${
                      m.role === "owner" ? "text-amber-700" : m.role === "admin" ? "text-blue-700" : "text-slate-700"
                    }`}>
                      {m.user_id} ({m.role})
                    </span>
                  </div>
                  <Button variant="destructive" size="small" onClick={() => handleRemoveMember(m.user_id)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
