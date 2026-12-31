"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  ExternalLink,
  ShieldCheck,
  BookmarkPlus,
  Clock,
  Star,
  Copy,
  Link as LinkIcon,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { OpportunityScoreCard } from "@/components/shared/OpportunityScoreCard"
import { LeadStatusBadge, WebsiteStatusBadge } from "@/components/shared/StatusBadge"
import { WEBSITE_STATUS_OPTIONS } from "@/lib/constants"
import { activityService, businessService, leadService } from "@/services/api"
import type { Business, Lead, LeadActivity, LeadNote, WebsiteStatus } from "@/types"

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Button
      variant="ghost"
      size="small"
      onClick={handleCopy}
      className="h-7 w-7 p-0"
      title={copied ? "Copied!" : `Copy ${label}`}
    >
      {copied ? (
        <span className="text-green-600">✓</span>
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </Button>
  )
}

export default function BusinessDetailsPage() {
  const params = useParams<{ id: string }>()
  const businessId = params.id

  const [business, setBusiness] = useState<Business | null>(null)
  const [savedLead, setSavedLead] = useState<Lead | null>(null)
  const [notes, setNotes] = useState<LeadNote[]>([])
  const [activities, setActivities] = useState<LeadActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const [verifying, setVerifying] = useState(false)
  const [savingLead, setSavingLead] = useState(false)
  const [manualStatus, setManualStatus] = useState<WebsiteStatus>("needs_verification")
  const [manualWebsite, setManualWebsite] = useState("")
  const [noteInput, setNoteInput] = useState("")

  const loadDetails = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await businessService.get(businessId)
      setBusiness(res.business)
      setSavedLead(res.saved_lead)
      setManualStatus(res.business.website_status)
      setManualWebsite(res.business.website || "")

      if (res.saved_lead) {
        const leadRes = await leadService.get(res.saved_lead.id)
        setNotes(leadRes.notes || [])
        setActivities(leadRes.activities || [])
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load business details")
    } finally {
      setLoading(false)
    }
  }, [businessId])

  useEffect(() => {
    loadDetails()
  }, [loadDetails])

  const handleVerifyWebsite = async () => {
    if (!business) return
    setVerifying(true)
    setError(null)
    setMessage(null)
    try {
      const res = await businessService.verifyWebsite(business.id)
      setBusiness(res.business)
      setManualStatus(res.business.website_status)
      setMessage("Website availability check completed.")
      if (savedLead) await loadDetails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setVerifying(false)
    }
  }

  const handleManualWebsiteUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!business) return
    setVerifying(true)
    setError(null)
    try {
      const res = await businessService.updateWebsiteStatus(
        business.id,
        manualStatus,
        manualWebsite,
      )
      setBusiness(res.business)
      setMessage("Website status updated.")
      if (savedLead) await loadDetails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update website status")
    } finally {
      setVerifying(false)
    }
  }

  const handleSaveAsLead = async () => {
    if (!business) return
    setSavingLead(true)
    setError(null)
    try {
      const res = await leadService.create({
        business_id: business.id,
        name: business.name,
        category: business.category,
        country: business.country,
        region: business.region || "Greater Accra",
        city: business.city || business.region || "Accra",
        address: business.address,
        phone: business.phone,
        email: business.email,
        website: business.website,
        website_status: business.website_status,
        discovery_source: business.discovery_source,
        description: business.description,
        status: "new",
        opportunity_score: business.opportunity_score,
      })
      setSavedLead(res.lead)
      setMessage("Saved to your leads pipeline.")
      await loadDetails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save lead")
    } finally {
      setSavingLead(false)
    }
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!savedLead || !noteInput.trim()) return
    try {
      await activityService.createNote(savedLead.id, noteInput.trim())
      setNoteInput("")
      await loadDetails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add note")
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

  if (!business) {
    return (
      <div className="space-y-4">
        <Link href="/find-businesses" className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Find Businesses
        </Link>
        <Card>
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            {error || "Business not found."}
          </CardContent>
        </Card>
      </div>
    )
  }

  const socialLinks = business.social_links ? Object.entries(business.social_links) : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/find-businesses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Find Businesses
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {business.name}
            </h1>
            <WebsiteStatusBadge status={business.website_status} />
            {savedLead && <LeadStatusBadge status={savedLead.status} />}
          </div>
          <p className="text-sm text-muted-foreground">
            {business.category} &bull; Discovered via {business.discovery_source}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={handleVerifyWebsite} disabled={verifying}>
            <ShieldCheck className="h-4 w-4 mr-2" />
            {verifying ? "Checking..." : "Verify Website"}
          </Button>
          {savedLead ? (
            <Link
              href={`/leads/${savedLead.id}`}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Manage Lead
            </Link>
          ) : (
            <Button onClick={handleSaveAsLead} disabled={savingLead}>
              <BookmarkPlus className="h-4 w-4 mr-2" />
              {savingLead ? "Saving..." : "Save as Lead"}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          {message}
        </div>
      )}

      {/* Contact Information - prominent contact card */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-lg">Contact Information</CardTitle>
          <CardDescription>
            Reach out to {business.name} directly using the details below.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {business.email ? (
            <div className="flex flex-col items-start gap-2 p-3 rounded-lg bg-muted border border-border">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Mail className="h-3 w-3" />
                <span>Email</span>
              </div>
              <div className="flex items-center gap-2 w-full">
                <a
                  href={`mailto:${business.email}`}
                  className="flex-1 text-primary font-medium hover:underline break-all"
                >
                  {business.email}
                </a>
                <CopyButton text={business.email} label="email" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted border border-border">
              <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
              <p className="text-xs font-medium text-muted-foreground">No email listed</p>
            </div>
          )}
          {business.phone ? (
            <div className="flex flex-col items-start gap-2 p-3 rounded-lg bg-muted border border-border">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Phone className="h-3 w-3" />
                <span>Phone</span>
              </div>
              <div className="flex items-center gap-2 w-full">
                <a
                  href={`tel:${business.phone}`}
                  className="flex-1 text-primary font-medium hover:underline break-all"
                >
                  {business.phone}
                </a>
                <CopyButton text={business.phone} label="phone" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted border border-border">
              <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
              <p className="text-xs font-medium text-muted-foreground">No phone listed</p>
            </div>
          )}
          {business.address ? (
            <div className="flex flex-col items-start gap-2 p-3 rounded-lg bg-muted border border-border">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <MapPin className="h-3 w-3" />
                <span>Address</span>
              </div>
              <div className="w-full">
                <p className="text-sm text-foreground break-all">{business.address}</p>
                <p className="text-xs text-muted-foreground">
                  {business.city}, {business.region}, {business.country}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted border border-border">
              <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
              <p className="text-xs font-medium text-muted-foreground">
                {business.city}, {business.region}, {business.country}
              </p>
            </div>
          )}
          {socialLinks.length > 0 && (
            <div className="flex flex-col items-start gap-2 p-3 rounded-lg bg-muted border border-border sm:col-span-2">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <LinkIcon className="h-3 w-3" />
                <span>Social Links</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap w-full">
                {socialLinks.map(([platform, url]) => {
                  return (
                    <a
                      key={platform}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background text-sm text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                    >
                      <LinkIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate max-w-xs">{platform.charAt(0).toUpperCase() + platform.slice(1)}</span>
                      <span className="ml-auto text-[10px] text-muted-foreground">Open</span>
                    </a>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Business Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Business Details</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Location</p>
                  <p className="text-foreground">
                    {business.address || `${business.city}, ${business.region}, ${business.country}`}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Globe className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">Website</p>
                  {business.website ? (
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline inline-flex items-center gap-1 break-all"
                    >
                      {business.website}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </a>
                  ) : (
                    <p className="text-foreground">No website URL listed</p>
                  )}
                </div>
              </div>
              {typeof business.rating === "number" && (
                <div className="flex items-start gap-2.5">
                  <Star className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Public Rating</p>
                    <p className="text-foreground">
                      {business.rating} / 5 ({business.user_rating_count ?? 0} reviews)
                    </p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Last Verified</p>
                  <p className="text-foreground">
                    {business.last_verified_at
                      ? new Date(business.last_verified_at).toLocaleString()
                      : "Not verified yet"}
                  </p>
                </div>
              </div>
              {business.description && (
                <div className="sm:col-span-2 pt-2 border-t border-border">
                  <p className="text-xs font-medium text-muted-foreground mb-1">
                    Description
                  </p>
                  <p className="text-foreground leading-relaxed">{business.description}</p>
                </div>
              )}
              {business.website_check_details?.reason && (
                <div className="sm:col-span-2 rounded-lg bg-muted p-3 border border-border text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Verification check: </span>
                  {business.website_check_details.reason}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Manual Website Status Update */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Manual Website Verification</CardTitle>
              <CardDescription>
                Update the website status after confirming directly or reviewing social links.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleManualWebsiteUpdate}
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
              >
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Status
                  </label>
                  <Select
                    value={manualStatus}
                    onValueChange={(v) => setManualStatus(v as WebsiteStatus)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WEBSITE_STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Website URL
                  </label>
                  <Input
                    value={manualWebsite}
                    onChange={(e) => setManualWebsite(e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <Button type="submit" disabled={verifying}>
                  Update Status
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Notes & Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Activity &amp; Notes Timeline</CardTitle>
              <CardDescription>
                Track discovery, website verification, notes, and lead outreach.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {savedLead ? (
                <form onSubmit={handleAddNote} className="space-y-2">
                  <Textarea
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add a note about this business..."
                  />
                  <Button type="submit" size="small">
                    Add Note
                  </Button>
                </form>
              ) : (
                <p className="text-xs text-muted-foreground rounded-lg bg-muted p-3 border border-border">
                  Save this business as a lead to add private notes and track contact attempts.
                </p>
              )}

              <div className="space-y-3 pt-2">
                {activities.length > 0 ? (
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
                ) : (
                  <div className="flex items-start justify-between gap-3 border-l-2 border-primary/40 pl-3 py-1">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        Discovery
                      </p>
                      <p className="text-sm text-foreground">
                        Discovered via {business.discovery_source}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(business.created_at).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>

              {notes.length > 0 && (
                <div className="pt-4 border-t border-border space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Saved Notes
                  </p>
                  {notes.map((n) => (
                    <div key={n.id} className="rounded-lg bg-muted p-3 text-sm">
                      <p>{n.content}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Opportunity Score */}
        <div className="space-y-6">
          <OpportunityScoreCard
            score={business.opportunity_score}
            breakdown={business.opportunity_breakdown}
          />
        </div>
      </div>
    </div>
  )
}
