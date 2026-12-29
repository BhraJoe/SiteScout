"use client"

import { Suspense, useEffect, useState, useCallback } from "react"
import { useSearchParams } from "next/navigation"
import { Search, Database, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BusinessTable } from "@/components/businesses/BusinessTable"
import {
  BUSINESS_CATEGORIES,
  DISCOVERY_SOURCES,
  GHANA_REGIONS,
  REGION_CITIES,
  WEBSITE_STATUS_OPTIONS,
} from "@/lib/constants"
import {
  activityService,
  businessService,
  integrationService,
  leadService,
} from "@/services/api"
import type { Business, DiscoverySourceStatus, WebsiteStatus } from "@/types"

function FindBusinessesContent() {
  const searchParams = useSearchParams()

  const [country, setCountry] = useState("Ghana")
  const [region, setRegion] = useState(searchParams.get("region") || "")
  const [city, setCity] = useState(searchParams.get("city") || "")
  const [category, setCategory] = useState(searchParams.get("category") || "")
  const [businessName, setBusinessName] = useState(searchParams.get("name") || "")
  const [websiteStatus, setWebsiteStatus] = useState<string>("")
  const [source, setSource] = useState("OpenStreetMap")
  const [sortBy, setSortBy] = useState<"created_at" | "opportunity_score" | "name">("created_at")

  const allCities = Object.values(REGION_CITIES).flat()

  const [results, setResults] = useState<Business[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [nextPageToken, setNextPageToken] = useState<string | undefined>(undefined)

  const [loading, setLoading] = useState(false)
  const [discovering, setDiscovering] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)

  const [sourcesStatus, setSourcesStatus] = useState<DiscoverySourceStatus[]>([])
  const [savedBusinessIds, setSavedBusinessIds] = useState<Set<string>>(new Set())
  const [savingId, setSavingId] = useState<string | null>(null)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)

  // Manual website status modal
  const [statusModalBusiness, setStatusModalBusiness] = useState<Business | null>(null)
  const [manualWebsiteStatus, setManualWebsiteStatus] = useState<WebsiteStatus>("no_website")
  const [manualWebsiteUrl, setManualWebsiteUrl] = useState("")
  const [updatingStatus, setUpdatingStatus] = useState(false)

  // Add note modal
  const [noteModalBusiness, setNoteModalBusiness] = useState<Business | null>(null)
  const [noteContent, setNoteContent] = useState("")
  const [savingNote, setSavingNote] = useState(false)

  const loadLibrary = useCallback(
    async (targetPage: number = 1) => {
      setLoading(true)
      setError(null)
      try {
        const res = await businessService.list({
          country,
          region: region || undefined,
          city: city || undefined,
          category: category || undefined,
          name: businessName || undefined,
          website_status: (websiteStatus || undefined) as WebsiteStatus | undefined,
          discovery_source: source === "all" ? undefined : source || undefined,
          sort_by: sortBy,
          sort_order: sortBy === "name" ? "asc" : "desc",
          page: targetPage,
          limit: 20,
        })
        setResults(res.businesses || [])
        setTotal(res.total || 0)
        setPage(res.page || 1)
        setTotalPages(res.total_pages || 1)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load businesses")
      } finally {
        setLoading(false)
      }
    },
    [businessName, category, city, country, region, sortBy, source, websiteStatus],
  )

  useEffect(() => {
    integrationService
      .directoryStatus()
      .then((res) => setSourcesStatus(res.sources || []))
      .catch(() => {})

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
  }, [])

  useEffect(() => {
    loadLibrary(1)
  }, [loadLibrary])

  const handleDiscover = async (pageToken?: string) => {
    setDiscovering(true)
    setError(null)
    setBanner(null)
    try {
      const res = await businessService.discover({
        country,
        region: region || undefined,
        city: city || undefined,
        category: category || undefined,
        name: businessName || undefined,
        website_status: (websiteStatus || undefined) as WebsiteStatus | undefined,
        discovery_source: source === "all" ? undefined : source || undefined,
        page_token: pageToken,
        limit: 20,
      })

      setResults((prev) =>
        pageToken ? [...prev, ...(res.businesses || [])] : res.businesses || [],
      )
      setTotal(res.total || 0)
      setNextPageToken(res.next_page_token)
      setBanner(
        `Retrieved ${res.businesses?.length || 0} businesses from ${res.source || source || "configured integration"}.` +
        (res.errors?.length ? ` (${res.errors.length} upsert error(s): ${res.errors.join("; ")})` : ""),
      )
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Business discovery failed",
      )
    } finally {
      setDiscovering(false)
    }
  }

  const ensureSavedLead = async (business: Business, initialStatus?: "contacted") => {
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
      status: initialStatus || "new",
      opportunity_score: business.opportunity_score,
    })
    setSavedBusinessIds((prev) => new Set(prev).add(business.id))
    return res.lead
  }

  const handleSaveAsLead = async (business: Business) => {
    setSavingId(business.id)
    setError(null)
    try {
      await ensureSavedLead(business)
      setBanner(`Saved "${business.name}" to your leads pipeline.`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save lead")
    } finally {
      setSavingId(null)
    }
  }

  const handleMarkAsContacted = async (business: Business) => {
    setSavingId(business.id)
    setError(null)
    try {
      if (!savedBusinessIds.has(business.id)) {
        const lead = await ensureSavedLead(business, "contacted")
        await activityService.recordContact(lead.id, "phone", "Initial outreach logged from discovery table")
      } else {
        const listRes = await leadService.list({ search: business.name, limit: 20 })
        const match = listRes.leads.find((l) => l.business_id === business.id)
        if (match) {
          await activityService.recordContact(match.id, "phone")
        }
      }
      setBanner(`Marked "${business.name}" as contacted.`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to mark as contacted")
    } finally {
      setSavingId(null)
    }
  }

  const handleVerifyWebsite = async (business: Business) => {
    setVerifyingId(business.id)
    setError(null)
    try {
      const res = await businessService.verifyWebsite(business.id)
      setResults((prev) =>
        prev.map((item) => (item.id === business.id ? res.business : item)),
      )
      setBanner(
        `Verified "${business.name}": ${res.business.website_status.replace(/_/g, " ")}.`,
      )
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Website verification failed")
    } finally {
      setVerifyingId(null)
    }
  }

  const handleSaveManualStatus = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!statusModalBusiness) return
    setUpdatingStatus(true)
    setError(null)
    try {
      const res = await businessService.updateWebsiteStatus(
        statusModalBusiness.id,
        manualWebsiteStatus,
        manualWebsiteUrl,
      )
      setResults((prev) =>
        prev.map((item) =>
          item.id === statusModalBusiness.id ? res.business : item,
        ),
      )
      setStatusModalBusiness(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update website status")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!noteModalBusiness || !noteContent.trim()) return
    setSavingNote(true)
    setError(null)
    try {
      let leadId: string | undefined
      if (!savedBusinessIds.has(noteModalBusiness.id)) {
        const created = await ensureSavedLead(noteModalBusiness)
        leadId = created.id
      } else {
        const listRes = await leadService.list({
          search: noteModalBusiness.name,
          limit: 20,
        })
        leadId = listRes.leads.find(
          (l) => l.business_id === noteModalBusiness.id,
        )?.id
      }
      if (leadId) {
        await activityService.createNote(leadId, noteContent.trim())
      }
      setBanner(`Added note for "${noteModalBusiness.name}".`)
      setNoteModalBusiness(null)
      setNoteContent("")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add note")
    } finally {
      setSavingNote(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Find Businesses
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Discover real businesses across Ghana and identify website opportunities.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => loadLibrary(1)}
            disabled={loading}
          >
            <Database className="h-4 w-4 mr-2" />
            Filter Saved Catalog
          </Button>
          <Button
            onClick={() => handleDiscover(undefined)}
            disabled={discovering}
          >
            <Search className="h-4 w-4 mr-2" />
            {discovering ? "Discovering..." : "Find Businesses"}
          </Button>
        </div>
      </div>

      {/* Integration Status Bar */}
      {sourcesStatus.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-xs">
          <span className="font-semibold text-muted-foreground mr-1">
            Discovery Sources:
          </span>
          {sourcesStatus.map((src) => (
            <Badge
              key={src.name}
              variant={src.available ? "success" : "secondary"}
              title={src.message}
              className="gap-1"
            >
              {src.name}: {src.available ? "Available" : "Unavailable"}
            </Badge>
          ))}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>{error}</div>
        </div>
      )}

      {banner && (
        <div className="flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <div>{banner}</div>
        </div>
      )}

      {/* Search Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Search Filters</CardTitle>
          <CardDescription>
            Example: Country Ghana, Region Ashanti, City Kumasi, Category Restaurants
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Country
              </label>
              <Select value={country} onValueChange={setCountry}>
                <SelectTrigger>
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Ghana">Ghana</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Region
              </label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger>
                  <SelectValue placeholder="All regions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All regions</SelectItem>
                  {GHANA_REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                City
              </label>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger>
                  <SelectValue placeholder="All cities" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All cities</SelectItem>
                  {allCities.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Category
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {BUSINESS_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Business Name
              </label>
              <Input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Search by business name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Website Availability
              </label>
              <Select value={websiteStatus} onValueChange={setWebsiteStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All statuses</SelectItem>
                  {WEBSITE_STATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Discovery Source
              </label>
              <Select value={source} onValueChange={setSource}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sources</SelectItem>
                  {DISCOVERY_SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Sort By
              </label>
              <Select
                value={sortBy}
                onValueChange={(v) =>
                  setSortBy(v as "created_at" | "opportunity_score" | "name")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Most Recent</SelectItem>
                  <SelectItem value="opportunity_score">Highest Opportunity Score</SelectItem>
                  <SelectItem value="name">Business Name (A–Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-base">Search Results</CardTitle>
            <CardDescription>
              {total} {total === 1 ? "business" : "businesses"} matching criteria
            </CardDescription>
          </div>
          {nextPageToken && (
            <Button
              variant="outline"
              size="small"
              onClick={() => handleDiscover(nextPageToken)}
              disabled={discovering}
            >
              Load More from Source
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {loading || discovering ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <p className="text-sm font-medium text-foreground mb-1">
                No businesses found for these filters.
              </p>
              <p className="text-xs text-muted-foreground max-w-md mb-4">
                Select a region, city, or category above and click &ldquo;Find Businesses&rdquo;
                to retrieve live results from configured discovery integrations.
              </p>
            </div>
          ) : (
            <>
              <BusinessTable
                businesses={results}
                savingId={savingId}
                verifyingId={verifyingId}
                savedBusinessIds={savedBusinessIds}
                onSaveAsLead={handleSaveAsLead}
                onVerifyWebsite={handleVerifyWebsite}
                onOpenStatusModal={(b) => {
                  setStatusModalBusiness(b)
                  setManualWebsiteStatus(b.website_status)
                  setManualWebsiteUrl(b.website || "")
                }}
                onAddNoteAndSave={(b) => {
                  setNoteModalBusiness(b)
                  setNoteContent("")
                }}
                onMarkAsContacted={handleMarkAsContacted}
              />
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="small"
                      disabled={page <= 1}
                      onClick={() => loadLibrary(page - 1)}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      disabled={page >= totalPages}
                      onClick={() => loadLibrary(page + 1)}
                    >
                      Next <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Manual Website Status Dialog */}
      <Dialog
        open={Boolean(statusModalBusiness)}
        onClose={() => setStatusModalBusiness(null)}
        title="Update Website Status"
        description={
          statusModalBusiness
            ? `Manually verify or update website status for ${statusModalBusiness.name}.`
            : undefined
        }
      >
        <form onSubmit={handleSaveManualStatus} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Website Status
            </label>
            <Select
              value={manualWebsiteStatus}
              onValueChange={(v) => setManualWebsiteStatus(v as WebsiteStatus)}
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
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Website URL (optional)
            </label>
            <Input
              value={manualWebsiteUrl}
              onChange={(e) => setManualWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStatusModalBusiness(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updatingStatus}>
              {updatingStatus ? "Saving..." : "Save Status"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add Note Dialog */}
      <Dialog
        open={Boolean(noteModalBusiness)}
        onClose={() => setNoteModalBusiness(null)}
        title="Add Business Note"
        description={
          noteModalBusiness
            ? `Save a note for ${noteModalBusiness.name} (creates a lead automatically if not yet saved).`
            : undefined
        }
      >
        <form onSubmit={handleSaveNote} className="space-y-4">
          <Textarea
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
            placeholder="e.g. Verified Instagram page only, no standalone domain. Best time to call is morning."
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setNoteModalBusiness(null)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={savingNote}>
              {savingNote ? "Saving..." : "Save Note"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}

export default function FindBusinessesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-muted-foreground">
          Loading business discovery...
        </div>
      }
    >
      <FindBusinessesContent />
    </Suspense>
  )
}
