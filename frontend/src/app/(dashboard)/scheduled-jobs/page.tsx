"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, RefreshCw, Clock, Play } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"
import { scheduledJobService } from "@/services/api"
import type { ScheduledDiscoveryJob } from "@/types"

export default function ScheduledJobsPage() {
  const [jobs, setJobs] = useState<ScheduledDiscoveryJob[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [country, setCountry] = useState("Ghana")
  const [region, setRegion] = useState("")
  const [city, setCity] = useState("")
  const [category, setCategory] = useState("")
  const [cron, setCron] = useState("0 9 * * 1")

  const loadJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await scheduledJobService.list()
      setJobs(res.jobs || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to list scheduled jobs")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadJobs()
  }, [loadJobs])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await scheduledJobService.create({
        name,
        country,
        region: region || undefined,
        city: city || undefined,
        category: category || undefined,
        cron_expression: cron,
      })
      setCreateOpen(false)
      setName("")
      setCountry("Ghana")
      setRegion("")
      setCity("")
      setCategory("")
      setCron("0 9 * * 1")
      await loadJobs()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create scheduled job")
    }
  }

  const handleToggle = async (job: ScheduledDiscoveryJob) => {
    try {
      await scheduledJobService.update(job.id, { is_active: !job.is_active })
      await loadJobs()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update job")
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this scheduled job?")) return
    try {
      await scheduledJobService.delete(id)
      await loadJobs()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete job")
    }
  }

  const handleRun = async () => {
    try {
      const res = await scheduledJobService.run()
      setError(null)
      window.alert(`Ran scheduled jobs. Found ${res.results.reduce((sum, r) => sum + r.found, 0)} businesses total.`)
      await loadJobs()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to run scheduled jobs")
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
            Scheduled Discovery Jobs
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Automate business discovery on a recurring cron schedule.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleRun} disabled={loading}>
            <Play className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Run Now
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> New Job
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Clock className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No scheduled jobs yet. Create a job to auto-discover businesses on a schedule.
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <Card key={job.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    job.is_active ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                  }`}>
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-medium">{job.name}</CardTitle>
                    <CardDescription className="text-xs">
                      {job.category || "All categories"} &bull; {job.region || "All regions"} &bull; {job.city || "All cities"}
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => handleToggle(job)}
                >
                  {job.is_active ? "Pause" : "Activate"}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Schedule
                    </p>
                    <p className="text-sm text-foreground font-mono">{job.cron_expression}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Total Runs
                    </p>
                    <p className="text-sm text-foreground">{job.total_runs}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-muted border border-border">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Businesses Found
                    </p>
                    <p className="text-sm text-foreground">{job.total_found}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Next run: {job.next_run_at ? new Date(job.next_run_at).toLocaleString() : "Not scheduled"}
                  </span>
                  <Button variant="outline" size="small" onClick={() => handleDelete(job.id)}>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Scheduled Discovery Job"
        description="Set up a recurring job to discover businesses automatically."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Job Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekly Accra Restaurants"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Country
              </label>
              <Input value={country} onChange={(e) => setCountry(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Region
              </label>
              <Input value={region} onChange={(e) => setRegion(e.target.value)} placeholder="e.g. Greater Accra" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                City
              </label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Accra" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground uppercase">
                Category
              </label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. Restaurants" />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Cron Expression
            </label>
            <Input
              value={cron}
              onChange={(e) => setCron(e.target.value)}
              placeholder="0 9 * * 1"
              required
            />
            <p className="text-xs text-muted-foreground">
              Example: "0 9 * * 1" runs every Monday at 9:00 AM.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Job"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
