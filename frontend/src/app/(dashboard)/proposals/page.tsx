"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, RefreshCw, FileText, Save } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"
import { proposalService } from "@/services/api"
import type { ProposalTemplate } from "@/types"
import { LeadStatusBadge } from "@/components/shared/StatusBadge"

const TIER_LABELS: Record<string, string> = {
  starter: "Starter",
  growth: "Growth",
  enterprise: "Enterprise",
}

export default function ProposalsPage() {
  const [templates, setTemplates] = useState<ProposalTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [title, setTitle] = useState("Website Development Proposal")
  const [priceTier, setPriceTier] = useState<"starter" | "growth" | "enterprise">("starter")
  const [priceAmount, setPriceAmount] = useState("500")
  const [currency, setCurrency] = useState("USD")
  const [timelineDays, setTimelineDays] = useState("14")
  const [includesSeo, setIncludesSeo] = useState(true)
  const [includesHosting, setIncludesHosting] = useState(true)
  const [includesMaintenance, setIncludesMaintenance] = useState(false)
  const [isDefault, setIsDefault] = useState(false)

  const loadTemplates = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await proposalService.list()
      setTemplates(res.templates || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to list proposal templates")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await proposalService.create({
        name,
        title,
        price_tier: priceTier,
        price_amount: parseInt(priceAmount) || 0,
        currency,
        timeline_days: parseInt(timelineDays) || 14,
        includes_seo: includesSeo,
        includes_hosting: includesHosting,
        includes_maintenance: includesMaintenance,
        is_default: isDefault,
      })
      setCreateOpen(false)
      setName("")
      setTitle("Website Development Proposal")
      setPriceTier("starter")
      setPriceAmount("500")
      setCurrency("USD")
      setTimelineDays("14")
      setIncludesSeo(true)
      setIncludesHosting(true)
      setIncludesMaintenance(false)
      setIsDefault(false)
      await loadTemplates()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create proposal template")
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this proposal template?")) return
    try {
      await proposalService.delete(id)
      await loadTemplates()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete template")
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
            Proposals
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Website project proposal templates for converted and interested leads.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Template
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {templates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No proposal templates yet. Create your first template.
            </p>
          </div>
        ) : (
          templates.map((t) => (
            <Card key={t.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center bg-primary/10 text-primary`}>
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-medium">{t.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {TIER_LABELS[t.price_tier]} &bull; {t.currency} {t.price_amount} &bull; {t.timeline_days} days
                    </CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    t.is_default ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"
                  }`}>
                    {t.is_default ? "Default" : "Template"}
                  </span>
                  <Button variant="outline" size="small" onClick={() => handleDelete(t.id)}>
                    Delete
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Price
                    </p>
                    <p className="text-sm text-foreground font-mono">
                      {t.currency} {t.price_amount}
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Timeline
                    </p>
                    <p className="text-sm text-foreground">{t.timeline_days} days</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      SEO
                    </p>
                    <p className="text-sm text-foreground">
                      {t.includes_seo ? "Included" : "Not included"}
                    </p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Hosting
                    </p>
                    <p className="text-sm text-foreground">
                      {t.includes_hosting ? "Included" : "Not included"}
                    </p>
                  </div>
                </div>
                {t.includes_maintenance && (
                  <div className="p-2 rounded-lg bg-muted border border-border text-xs">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Maintenance
                    </p>
                    <p className="text-sm text-foreground">Included</p>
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
        title="Create Proposal Template"
        description="Create a website project proposal template for your leads."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Template Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Starter Website Package"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Proposal Title
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Price Tier
              </label>
              <Select value={priceTier} onValueChange={(v) => setPriceTier(v as "starter" | "growth" | "enterprise")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select tier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="starter">Starter</SelectItem>
                  <SelectItem value="growth">Growth</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Price Amount
              </label>
              <Input
                type="number"
                value={priceAmount}
                onChange={(e) => setPriceAmount(e.target.value)}
                placeholder="500"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Currency
              </label>
              <Input
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="USD"
                required
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Timeline (days)
            </label>
            <Input
              type="number"
              value={timelineDays}
              onChange={(e) => setTimelineDays(e.target.value)}
              placeholder="14"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              checked={includesSeo}
              onChange={(e) => setIncludesSeo(e.target.checked)}
              type="checkbox"
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label className="text-sm text-muted-foreground">Include SEO</label>
          </div>
          <div className="flex items-center gap-2">
            <input
              checked={includesHosting}
              onChange={(e) => setIncludesHosting(e.target.checked)}
              type="checkbox"
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label className="text-sm text-muted-foreground">Include Hosting</label>
          </div>
          <div className="flex items-center gap-2">
            <input
              checked={includesMaintenance}
              onChange={(e) => setIncludesMaintenance(e.target.checked)}
              type="checkbox"
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label className="text-sm text-muted-foreground">Include Maintenance</label>
          </div>
          <div className="flex items-center gap-2">
            <input
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              type="checkbox"
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            <label className="text-sm text-muted-foreground">Set as default template</label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Template"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
