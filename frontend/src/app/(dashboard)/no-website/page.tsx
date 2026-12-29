"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BusinessTable } from "@/components/businesses/BusinessTable"
import { Dialog } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { WEBSITE_STATUS_OPTIONS } from "@/lib/constants"
import { activityService, businessService, leadService } from "@/services/api"
import type { Business, WebsiteStatus } from "@/types"

export default function NoWebsitePage() {
  const [statusFilter, setStatusFilter] = useState<WebsiteStatus>("no_website")
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const [savedBusinessIds, setSavedBusinessIds] = useState<Set<string>>(new Set())
  const [savingId, setSavingId] = useState<string | null>(null)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)

  const [statusModalBusiness, setStatusModalBusiness] = useState<Business | null>(null)
  const [manualStatus, setManualStatus] = useState<WebsiteStatus>("no_website")
  const [manualUrl, setManualUrl] = useState("")
  const [noteModalBusiness, setNoteModalBusiness] = useState<Business | null>(null)
  const [noteContent, setNoteContent] = useState("")

  const loadBusinesses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await businessService.list({
        website_status: statusFilter,
        sort_by: "opportunity_score",
        sort_order: "desc",
        limit: 50,
      })
      setBusinesses(res.businesses || [])
      setTotal(res.total || 0)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load businesses")
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    loadBusinesses()
    leadService
      .list({ limit: 100 })
      .then((res) => {
        const ids = new Set<string>()
        for (const lead of res.leads || []) {
          if (lead.business_id) ids.add(lead.business_id)
        }
        setSavedBusinessIds(ids)
      })
      .catch(() => {})
  }, [loadBusinesses])

  const handleSaveAsLead = async (business: Business) => {
    setSavingId(business.id)
    setError(null)
    try {
      await leadService.create({
        business_id: business.id,
        name: business.name,
        category: business.category,
        country: business.country,
        region: business.region || "Greater Accra",
        city: business.city || "Accra",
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
      setSavedBusinessIds((prev) => new Set(prev).add(business.id))
      setBanner(`Saved "${business.name}" to your leads.`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save lead")
    } finally {
      setSavingId(null)
    }
  }

  const handleVerifyWebsite = async (business: Business) => {
    setVerifyingId(business.id)
    setError(null)
    try {
      await businessService.verifyWebsite(business.id)
      await loadBusinesses()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed")
    } finally {
      setVerifyingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            No Website Opportunities
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Businesses prioritized by opportunity score that lack an active standalone website.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-56">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as WebsiteStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="no_website">No Website Listed</SelectItem>
                <SelectItem value="needs_verification">Needs Verification</SelectItem>
                <SelectItem value="website_unavailable">Website Unavailable</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Link
            href="/find-businesses"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Discover More
          </Link>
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

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {WEBSITE_STATUS_OPTIONS.find((o) => o.value === statusFilter)?.label}
          </CardTitle>
          <CardDescription>{total} businesses sorted by opportunity score</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : businesses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <p className="text-sm font-medium text-foreground mb-1">
                No businesses in this status yet.
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Discover businesses on Find Businesses or verify records marked as Needs Verification.
              </p>
              <Link
                href="/find-businesses"
                className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-xs font-medium hover:bg-secondary"
              >
                Go to Find Businesses
              </Link>
            </div>
          ) : (
            <BusinessTable
              businesses={businesses}
              savingId={savingId}
              verifyingId={verifyingId}
              savedBusinessIds={savedBusinessIds}
              onSaveAsLead={handleSaveAsLead}
              onVerifyWebsite={handleVerifyWebsite}
              onOpenStatusModal={(b) => {
                setStatusModalBusiness(b)
                setManualStatus(b.website_status)
                setManualUrl(b.website || "")
              }}
              onAddNoteAndSave={(b) => {
                setNoteModalBusiness(b)
                setNoteContent("")
              }}
              onMarkAsContacted={async (b) => {
                if (!savedBusinessIds.has(b.id)) {
                  const res = await leadService.create({
                    business_id: b.id,
                    name: b.name,
                    category: b.category,
                    country: b.country,
                    region: b.region || "Greater Accra",
                    city: b.city || "Accra",
                    phone: b.phone,
                    website_status: b.website_status,
                    discovery_source: b.discovery_source,
                    status: "contacted",
                  })
                  setSavedBusinessIds((prev) => new Set(prev).add(b.id))
                  await activityService.recordContact(res.lead.id, "phone")
                  setBanner(`Marked "${b.name}" as contacted.`)
                }
              }}
            />
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(statusModalBusiness)}
        onClose={() => setStatusModalBusiness(null)}
        title="Update Website Status"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!statusModalBusiness) return
            await businessService.updateWebsiteStatus(
              statusModalBusiness.id,
              manualStatus,
              manualUrl,
            )
            setStatusModalBusiness(null)
            await loadBusinesses()
          }}
          className="space-y-4"
        >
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
          <Input
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="https://example.com"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setStatusModalBusiness(null)}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(noteModalBusiness)}
        onClose={() => setNoteModalBusiness(null)}
        title="Add Note"
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!noteModalBusiness || !noteContent.trim()) return
            if (!savedBusinessIds.has(noteModalBusiness.id)) {
              const res = await leadService.create({
                business_id: noteModalBusiness.id,
                name: noteModalBusiness.name,
                category: noteModalBusiness.category,
                country: noteModalBusiness.country,
                region: noteModalBusiness.region || "Greater Accra",
                city: noteModalBusiness.city || "Accra",
                phone: noteModalBusiness.phone,
                website_status: noteModalBusiness.website_status,
                discovery_source: noteModalBusiness.discovery_source,
                status: "new",
              })
              setSavedBusinessIds((prev) => new Set(prev).add(noteModalBusiness.id))
              await activityService.createNote(res.lead.id, noteContent.trim())
            }
            setNoteModalBusiness(null)
            setNoteContent("")
            setBanner("Note saved.")
          }}
          className="space-y-4"
        >
          <Textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="Add outreach notes..."
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setNoteModalBusiness(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Note</Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
