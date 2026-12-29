"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import {
  Plus,
  Download,
  Eye,
  Edit3,
  Trash2,
  PhoneCall,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { LeadFormModal } from "@/components/leads/LeadFormModal"
import {
  LeadStatusBadge,
  OpportunityScoreBadge,
  WebsiteStatusBadge,
} from "@/components/shared/StatusBadge"
import { LEAD_STATUS_OPTIONS, WEBSITE_STATUS_OPTIONS } from "@/lib/constants"
import { activityService, exportService, leadService } from "@/services/api"
import type { Lead, LeadStatus, WebsiteStatus } from "@/types"

interface LeadsWorkspaceProps {
  title: string
  description: string
  fixedStatus?: LeadStatus
}

export function LeadsWorkspace({
  title,
  description,
  fixedStatus,
}: LeadsWorkspaceProps) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)

  const [statusFilter, setStatusFilter] = useState<string>(fixedStatus || "all")
  const [websiteStatusFilter, setWebsiteStatusFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<string>("created_at")

  const [modalOpen, setModalOpen] = useState(false)
  const [editingLead, setEditingLead] = useState<Lead | null>(null)

  const loadLeads = useCallback(
    async (targetPage: number = 1) => {
      setLoading(true)
      setError(null)
      try {
        const effectiveStatus = fixedStatus || (statusFilter !== "all" ? (statusFilter as LeadStatus) : undefined)
        const res = await leadService.list({
          status: effectiveStatus,
          website_status:
            websiteStatusFilter !== "all"
              ? (websiteStatusFilter as WebsiteStatus)
              : undefined,
          search: search.trim() || undefined,
          sort_by: sortBy,
          sort_order: sortBy === "name" ? "asc" : "desc",
          page: targetPage,
          limit: 20,
        })
        setLeads(res.leads || [])
        setTotal(res.total || 0)
        setPage(res.page || 1)
        setTotalPages(res.total_pages || 1)
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to load leads")
      } finally {
        setLoading(false)
      }
    },
    [fixedStatus, search, sortBy, statusFilter, websiteStatusFilter],
  )

  useEffect(() => {
    loadLeads(1)
  }, [loadLeads])

  const handleSaveModal = async (values: Partial<Lead>) => {
    if (editingLead) {
      await leadService.update(editingLead.id, values)
      setBanner(`Updated "${values.name}".`)
    } else {
      await leadService.create(values)
      setBanner(`Created lead "${values.name}".`)
    }
    await loadLeads(page)
  }

  const handleDelete = async (lead: Lead) => {
    if (!window.confirm(`Delete lead "${lead.name}"? This cannot be undone.`)) return
    setError(null)
    try {
      await leadService.delete(lead.id)
      setBanner(`Deleted "${lead.name}".`)
      await loadLeads(page)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete lead")
    }
  }

  const handleQuickContact = async (lead: Lead) => {
    setError(null)
    try {
      await activityService.recordContact(lead.id, "phone")
      setBanner(`Logged contact attempt for "${lead.name}".`)
      await loadLeads(page)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to record contact")
    }
  }

  const handleExportCsv = async () => {
    setExporting(true)
    setError(null)
    try {
      const effectiveStatus = fixedStatus || (statusFilter !== "all" ? (statusFilter as LeadStatus) : undefined)
      await exportService.downloadLeadsCsv({
        status: effectiveStatus,
        website_status:
          websiteStatusFilter !== "all"
            ? (websiteStatusFilter as WebsiteStatus)
            : undefined,
      })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "CSV export failed")
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={handleExportCsv} disabled={exporting}>
            <Download className="h-4 w-4 mr-2" />
            {exporting ? "Exporting..." : "Export CSV"}
          </Button>
          <Button
            onClick={() => {
              setEditingLead(null)
              setModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Lead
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

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Filters &amp; Sorting</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Search
              </label>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, city, category, phone..."
              />
            </div>

            {!fixedStatus && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase">
                  Lead Status
                </label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    {LEAD_STATUS_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Website Status
              </label>
              <Select
                value={websiteStatusFilter}
                onValueChange={setWebsiteStatusFilter}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Website Statuses</SelectItem>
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
                Sort By
              </label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="created_at">Most Recent</SelectItem>
                  <SelectItem value="opportunity_score">Opportunity Score</SelectItem>
                  <SelectItem value="follow_up_date">Follow-up Date</SelectItem>
                  <SelectItem value="name">Business Name (A–Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Saved Leads</CardTitle>
          <CardDescription>{total} matching leads</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <p className="text-sm font-medium text-foreground mb-1">
                No leads found in this view.
              </p>
              <p className="text-xs text-muted-foreground mb-4">
                Save businesses from Find Businesses or add a lead manually.
              </p>
              <Link
                href="/find-businesses"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Find Businesses
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-4 py-3">Business</TableHead>
                      <TableHead className="px-4 py-3">Category</TableHead>
                      <TableHead className="px-4 py-3">Location</TableHead>
                      <TableHead className="px-4 py-3">Phone</TableHead>
                      <TableHead className="px-4 py-3">Website Status</TableHead>
                      <TableHead className="px-4 py-3">Lead Status</TableHead>
                      <TableHead className="px-4 py-3">Score</TableHead>
                      <TableHead className="px-4 py-3">Follow-up</TableHead>
                      <TableHead className="px-4 py-3 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell className="px-4 py-3 font-semibold">
                          <Link
                            href={`/leads/${lead.id}`}
                            className="text-foreground hover:text-primary hover:underline"
                          >
                            {lead.name}
                          </Link>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                          {lead.category}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {lead.city}, {lead.region}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                          {lead.phone || "—"}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <WebsiteStatusBadge status={lead.website_status} />
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <LeadStatusBadge status={lead.status} />
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <OpportunityScoreBadge score={lead.opportunity_score} />
                        </TableCell>
                        <TableCell className="px-4 py-3 text-xs text-muted-foreground">
                          {lead.follow_up_date
                            ? new Date(lead.follow_up_date).toLocaleDateString()
                            : "—"}
                        </TableCell>
                        <TableCell className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/leads/${lead.id}`}
                              title="View lead details"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <Button
                              variant="ghost"
                              size="small"
                              className="h-8 w-8 p-0"
                              title="Log contact attempt"
                              onClick={() => handleQuickContact(lead)}
                            >
                              <PhoneCall className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="small"
                              className="h-8 w-8 p-0"
                              title="Edit lead"
                              onClick={() => {
                                setEditingLead(lead)
                                setModalOpen(true)
                              }}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="small"
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                              title="Delete lead"
                              onClick={() => handleDelete(lead)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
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
                      onClick={() => loadLeads(page - 1)}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      disabled={page >= totalPages}
                      onClick={() => loadLeads(page + 1)}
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

      <LeadFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialLead={editingLead}
        defaultStatus={fixedStatus || "new"}
        onSave={handleSaveModal}
      />
    </div>
  )
}
