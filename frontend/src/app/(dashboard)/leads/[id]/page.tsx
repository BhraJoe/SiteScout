"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  ExternalLink,
  Calendar,
  PhoneCall,
  Trash2,
  Edit3,
  RefreshCw,
  Shield,
  Target,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LeadFormModal } from "@/components/leads/LeadFormModal"
import { OpportunityScoreCard } from "@/components/shared/OpportunityScoreCard"
import { LeadStatusBadge, WebsiteStatusBadge } from "@/components/shared/StatusBadge"
import { LEAD_STATUS_OPTIONS } from "@/lib/constants"
import { activityService, leadConversionService, leadService, websiteAuditService, outreachService } from "@/services/api"
import type { Lead, LeadActivity, LeadNote, LeadStatus, WebsiteAudit } from "@/types"

export default function LeadDetailsPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const leadId = params.id

  const [lead, setLead] = useState<Lead | null>(null)
  const [notes, setNotes] = useState<LeadNote[]>([])
  const [activities, setActivities] = useState<LeadActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)

  const [editOpen, setEditOpen] = useState(false)
  const [noteInput, setNoteInput] = useState("")
  const [contactChannel, setContactChannel] = useState<
    "phone" | "email" | "whatsapp" | "in_person" | "other"
  >("phone")
  const [contactNote, setContactNote] = useState("")
  const [followUpDate, setFollowUpDate] = useState("")
  const [followUpNote, setFollowUpNote] = useState("")
  const [calculatingScore, setCalculatingScore] = useState(false)
  const [auditOpen, setAuditOpen] = useState(false)
  const [auditUrl, setAuditUrl] = useState("")
  const [outreachOpen, setOutreachOpen] = useState(false)
  const [outreachSubject, setOutreachSubject] = useState("")
  const [outreachBody, setOutreachBody] = useState("")
  const [outreachChannel, setOutreachChannel] = useState<"email" | "whatsapp" | "sms">("email")

  const loadLead = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await leadService.get(leadId)
      setLead(res.lead)
      setNotes(res.notes || [])
      setActivities(res.activities || [])
      setFollowUpDate(res.lead.follow_up_date ? res.lead.follow_up_date.slice(0, 10) : "")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load lead details")
    } finally {
      setLoading(false)
    }
  }, [leadId])

  useEffect(() => {
    loadLead()
  }, [loadLead])

  const handleStatusChange = async (newStatus: string) => {
    if (!lead) return
    setError(null)
    try {
      await leadService.updateStatus(lead.id, newStatus as LeadStatus)
      setBanner(`Lead status updated to ${newStatus.replace(/_/g, " ")}.`)
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status")
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !noteInput.trim()) return
    setError(null)
    try {
      await activityService.createNote(lead.id, noteInput.trim())
      setNoteInput("")
      setBanner("Note added.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add note")
    }
  }

  const handleRecordContact = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead) return
    setError(null)
    try {
      await activityService.recordContact(lead.id, contactChannel, contactNote.trim() || undefined)
      setContactNote("")
      setBanner("Contact attempt recorded.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to log contact")
    }
  }

  const handleScheduleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !followUpDate) return
    setError(null)
    try {
      await activityService.recordFollowUp(
        lead.id,
        new Date(followUpDate).toISOString(),
        followUpNote.trim() || undefined,
      )
      setFollowUpNote("")
      setBanner("Follow-up scheduled.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to schedule follow-up")
    }
  }

  const handleDelete = async () => {
    if (!lead || !window.confirm(`Delete "${lead.name}"?`)) return
    await leadService.delete(lead.id)
    router.push("/leads")
  }

  const handleCalculateConversionScore = async () => {
    if (!lead) return
    setCalculatingScore(true)
    setError(null)
    try {
      await leadConversionService.calculate(lead.id)
      setBanner("Conversion score calculated.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to calculate conversion score")
    } finally {
      setCalculatingScore(false)
    }
  }

  const handleCreateAudit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !auditUrl.trim()) return
    setError(null)
    try {
      await websiteAuditService.create({
        business_id: lead.business_id || undefined,
        lead_id: lead.id,
        url: auditUrl.trim(),
      })
      setAuditOpen(false)
      setAuditUrl("")
      setBanner("Website audit created.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create website audit")
    }
  }

  const handleCreateOutreach = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!lead || !outreachSubject.trim() || !outreachBody.trim()) return
    setError(null)
    try {
      await outreachService.create({
        lead_id: lead.id,
        subject: outreachSubject.trim(),
        body: outreachBody.trim(),
        channel: outreachChannel,
      })
      setOutreachOpen(false)
      setOutreachSubject("")
      setOutreachBody("")
      setOutreachChannel("email")
      setBanner("Outreach message created.")
      await loadLead()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create outreach message")
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-64 animate-pulse rounded-xl bg-slate-200" />
      </div>
    )
  }

  if (!lead) {
    return (
      <div className="space-y-4">
        <Link href="/leads" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Leads
        </Link>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {error || "Lead not found."}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/leads"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Leads
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {lead.name}
            </h1>
            <WebsiteStatusBadge status={lead.website_status} />
            <LeadStatusBadge status={lead.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {lead.category} &bull; Source: {lead.discovery_source}
          </p>
        </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-48">
              <Select value={lead.status} onValueChange={handleStatusChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LEAD_STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={handleCalculateConversionScore} disabled={calculatingScore}>
              <Target className={`h-4 w-4 mr-2 ${calculatingScore ? "animate-spin" : ""}`} />
              Calculate Conversion Score
            </Button>
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              <Edit3 className="h-4 w-4 mr-2" /> Edit
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4 mr-2" /> Delete
            </Button>
          </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {banner && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {banner}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Contact & Business Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Business &amp; Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Location</p>
                  <p>{lead.address || `${lead.city}, ${lead.region}, ${lead.country}`}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Phone</p>
                  <p>{lead.phone || "Not listed"}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Email</p>
                  <p>{lead.email || "Not listed"}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">Website</p>
                  {lead.website ? (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 break-all"
                    >
                      {lead.website}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p>No website listed</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Last Contacted</p>
                  <p>
                    {lead.last_contacted_at
                      ? new Date(lead.last_contacted_at).toLocaleString()
                      : "Not contacted yet"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Follow-up Date</p>
                  <p>
                    {lead.follow_up_date
                      ? new Date(lead.follow_up_date).toLocaleDateString()
                      : "None scheduled"}
                  </p>
                </div>
              </div>
              {lead.description && (
                <div className="sm:col-span-2 pt-2 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                  <p className="leading-relaxed">{lead.description}</p>
                </div>
              )}
              {lead.business_id && (
                <div className="sm:col-span-2">
                  <Link
                    href={`/businesses/${lead.business_id}`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    View original discovered business record &rarr;
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Outreach & Follow-up Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Log Contact Attempt</CardTitle>
                <CardDescription>Record a call, email, or WhatsApp outreach.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRecordContact} className="space-y-3">
                  <Select
                    value={contactChannel}
                    onValueChange={(v) =>
                      setContactChannel(
                        v as "phone" | "email" | "whatsapp" | "in_person" | "other",
                      )
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="phone">Phone Call</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="in_person">In Person</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="Summary of conversation..."
                  />
                  <Button type="submit" size="small" className="w-full">
                    <PhoneCall className="h-3.5 w-3.5 mr-2" />
                    Record Contact
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Schedule Follow-up</CardTitle>
                <CardDescription>Set next outreach reminder date.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleScheduleFollowUp} className="space-y-3">
                  <Input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    required
                  />
                  <Input
                    value={followUpNote}
                    onChange={(e) => setFollowUpNote(e.target.value)}
                    placeholder="Next step (e.g. send website proposal)"
                  />
                  <Button type="submit" variant="outline" size="small" className="w-full">
                    <Calendar className="h-3.5 w-3.5 mr-2" />
                    Save Follow-up
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Notes & Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Notes &amp; Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <form onSubmit={handleAddNote} className="space-y-2">
                <Textarea
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add a note about this prospect..."
                  required
                />
                <Button type="submit" size="small">
                  Add Note
                </Button>
              </form>

              {notes.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Notes ({notes.length})
                  </p>
                  {notes.map((n) => (
                    <div key={n.id} className="rounded-lg bg-muted p-3 text-sm border border-border">
                      <p>{n.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 pt-2 border-t border-border">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Activity Timeline
                </p>
                {activities.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No activities recorded yet.</p>
                ) : (
                  activities.map((act) => (
                    <div
                      key={act.id}
                      className="flex items-start justify-between gap-3 border-l-2 border-primary/40 pl-3 py-1"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                          {act.activity_type.replace(/_/g, " ")}
                        </p>
                        <p className="text-sm text-foreground">{act.description}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {new Date(act.created_at).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                Conversion Score
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold text-foreground">
                  {lead.conversion_score ?? "—"}/100
                </span>
                <Button
                  variant="outline"
                  size="small"
                  onClick={handleCalculateConversionScore}
                  disabled={calculatingScore}
                >
                  <RefreshCw className={`h-3.5 w-3.5 mr-1 ${calculatingScore ? "animate-spin" : ""}`} />
                  Recalculate
                </Button>
              </div>
              {lead.conversion_score != null && (
                <p className="text-xs text-muted-foreground">
                  Predicts likelihood of converting to a website project client.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Website Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleCreateAudit} className="space-y-2">
                <Input
                  value={auditUrl}
                  onChange={(e) => setAuditUrl(e.target.value)}
                  placeholder="https://example.com"
                  required
                />
                <Button type="submit" size="small" className="w-full">
                  Create Audit
                </Button>
              </form>
              <p className="text-xs text-muted-foreground">
                Audit the lead's website for tech stack, SEO, and performance gaps.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                Outreach Message
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleCreateOutreach} className="space-y-2">
                <Input
                  value={outreachSubject}
                  onChange={(e) => setOutreachSubject(e.target.value)}
                  placeholder="Subject line"
                  required
                />
                <Select
                  value={outreachChannel}
                  onValueChange={(v) => setOutreachChannel(v as "email" | "whatsapp" | "sms")}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Channel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                  </SelectContent>
                </Select>
                <Textarea
                  value={outreachBody}
                  onChange={(e) => setOutreachBody(e.target.value)}
                  placeholder="Your outreach message..."
                  className="h-32"
                  required
                />
                <Button type="submit" size="small" className="w-full">
                  Create Outreach
                </Button>
              </form>
              <p className="text-xs text-muted-foreground">
                Draft an outreach email, WhatsApp, or SMS message for this lead.
              </p>
            </CardContent>
          </Card>

          <OpportunityScoreCard
            score={lead.opportunity_score}
            breakdown={lead.opportunity_breakdown}
          />
        </div>
      </div>

      <LeadFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        initialLead={lead}
        onSave={async (values) => {
          await leadService.update(lead.id, values)
          await loadLead()
        }}
      />
    </div>
  )
}
