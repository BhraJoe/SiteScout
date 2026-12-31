"use client"

import { useEffect, useState, useCallback } from "react"
import {
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Link as LinkIcon,
  Star,
  Mail,
  Phone,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog } from "@/components/ui/dialog"
import { websiteAuditService } from "@/services/api"
import type { WebsiteAudit } from "@/types"
import { LeadStatusBadge } from "@/components/shared/StatusBadge"

function SeverityBadge({ severity }: { severity: string }) {
  const variants: Record<string, string> = {
    critical: "bg-red-100 text-red-700",
    high: "bg-orange-100 text-orange-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-blue-100 text-blue-700",
    info: "bg-slate-100 text-slate-700",
  }
  return (
    <span className={`text-xs font-medium px-2 py-1 rounded-full ${variants[severity] || variants.info}`}>
      {severity}
    </span>
  )
}

export default function WebsiteAuditsPage() {
  const [audits, setAudits] = useState<WebsiteAudit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [businessId, setBusinessId] = useState("")
  const [leadId, setLeadId] = useState("")
  const [url, setUrl] = useState("")

  const loadAudits = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await websiteAuditService.list()
      setAudits(res.audits || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load website audits")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAudits()
  }, [loadAudits])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await websiteAuditService.create({
        business_id: businessId || undefined,
        lead_id: leadId || undefined,
        url: url || undefined,
      })
      setCreateOpen(false)
      setBusinessId("")
      setLeadId("")
      setUrl("")
      await loadAudits()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create audit")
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
            Website Audits
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Audit business websites for tech stack, SEO, performance, and conversion gaps.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Audit
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {audits.length === 0 ? (
          <div className="col-span-3 flex flex-col items-center justify-center py-20 text-center">
            <ShieldAlert className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No website audits yet. Create your first audit to analyze a business website.
            </p>
          </div>
        ) : (
          audits.map((audit) => (
            <Card key={audit.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-sm font-medium">{audit.url}</CardTitle>
                  <CardDescription className="text-xs">
                    {new Date(audit.created_at).toLocaleDateString()}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1">
                  {audit.status === "completed" ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  ) : audit.status === "failed" ? (
                    <ShieldAlert className="h-4 w-4 text-red-500" />
                  ) : (
                    <Clock className="h-4 w-4 text-amber-500" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {audit.status === "completed" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-muted border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Audit Score
                      </p>
                      <p className="text-lg font-bold text-foreground">
                        {audit.score ?? "—"}/100
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        CMS Detected
                      </p>
                      <p className="text-sm text-foreground">
                        {audit.cms_detected || "Not detected"}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        SSL
                      </p>
                      <p className="text-sm text-foreground">
                        {audit.ssl_detected ? "Detected" : "Not detected"}
                      </p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted border border-border">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Mobile Friendly
                      </p>
                      <p className="text-sm text-foreground">
                        {audit.mobile_friendly ? "Yes" : "No"}
                      </p>
                    </div>
                  </div>
                )}
                {audit.issues.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Issues ({audit.issues.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {audit.issues.slice(0, 4).map((issue, i) => (
                        <SeverityBadge key={i} severity={issue.severity} />
                      ))}
                      {audit.issues.length > 4 && (
                        <span className="text-xs text-muted-foreground">
                          +{audit.issues.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
                {audit.recommendations.length > 0 && (
                  <div className="pt-2 border-t border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Recommendations
                    </p>
                    <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                      {audit.recommendations.slice(0, 3).map((r, i) => (
                        <li key={i}>{r.title}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Website Audit"
        description="Enter the business website URL to audit its tech stack, SEO, and performance."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Business ID (optional)
            </label>
            <Input
              value={businessId}
              onChange={(e) => setBusinessId(e.target.value)}
              placeholder="Business record ID"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Lead ID (optional)
            </label>
            <Input
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              placeholder="Lead record ID"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Website URL
            </label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Audit"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
