"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Building2,
  GlobeLock,
  Globe,
  Clock,
  Users,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  Shield,
  Mail,
  Phone as PhoneIcon,
  Clock as ClockIcon,
  FileText,
  Users as UsersIcon,
  RefreshCw,
  Search,
  ArrowRight,
  Activity,
} from "lucide-react"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts"
import { StatCard } from "@/components/dashboard/StatCards"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LeadStatusBadge, WebsiteStatusBadge } from "@/components/shared/StatusBadge"
import { BUSINESS_CATEGORIES, GHANA_REGIONS } from "@/lib/constants"
import { dashboardService } from "@/services/api"
import type { DashboardStats } from "@/types"

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [quickRegion, setQuickRegion] = useState("Ashanti")
  const [quickCity, setQuickCity] = useState("Kumasi")
  const [quickCategory, setQuickCategory] = useState("Restaurants")

  const loadDashboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await dashboardService.getStats()
      setStats(data)
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard metrics",
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    params.set("country", "Ghana")
    if (quickRegion) params.set("region", quickRegion)
    if (quickCity) params.set("city", quickCity)
    if (quickCategory) params.set("category", quickCategory)
    params.set("auto", "1")
    router.push(`/find-businesses?${params.toString()}`)
  }

  const statItems = [
    {
      title: "Businesses Discovered",
      value: stats?.total_businesses ?? 0,
      subtitle: "Shared discovery catalog",
      icon: <Building2 className="h-4 w-4" />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "No Website Listed",
      value: stats?.no_website ?? 0,
      subtitle: "Confirmed high-opportunity",
      icon: <GlobeLock className="h-4 w-4" />,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Website Found",
      value: stats?.website_found ?? 0,
      subtitle: "Verified active websites",
      icon: <Globe className="h-4 w-4" />,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Awaiting Verification",
      value: stats?.needs_verification ?? 0,
      subtitle: "Pending website check",
      icon: <Clock className="h-4 w-4" />,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Saved Leads",
      value: stats?.total_leads ?? 0,
      subtitle: "In your personal pipeline",
      icon: <Users className="h-4 w-4" />,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Contacted",
      value: stats?.contacted ?? 0,
      subtitle: "Outreach started",
      icon: <PhoneCall className="h-4 w-4" />,
      color: "bg-sky-50 text-sky-600",
    },
    {
      title: "Interested Prospects",
      value: stats?.interested ?? 0,
      subtitle: "Warm opportunities",
      icon: <Sparkles className="h-4 w-4" />,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Converted Clients",
      value: stats?.converted ?? 0,
      subtitle: "Closed website projects",
      icon: <CheckCircle2 className="h-4 w-4" />,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Teams",
      value: stats?.total_teams ?? 0,
      subtitle: "Team workspaces",
      icon: <UsersIcon className="h-4 w-4" />,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Website Audits",
      value: stats?.total_website_audits ?? 0,
      subtitle: "Tech & SEO audits",
      icon: <Shield className="h-4 w-4" />,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Outreach Emails",
      value: stats?.total_outreach_emails ?? 0,
      subtitle: "AI outreach messages",
      icon: <Mail className="h-4 w-4" />,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "SMS Messages",
      value: stats?.total_sms_messages ?? 0,
      subtitle: "Queued & sent SMS",
      icon: <PhoneIcon className="h-4 w-4" />,
      color: "bg-sky-50 text-sky-600",
    },
    {
      title: "Scheduled Jobs",
      value: stats?.total_scheduled_jobs ?? 0,
      subtitle: "Auto-discovery cron",
      icon: <ClockIcon className="h-4 w-4" />,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Proposals",
      value: stats?.total_proposals ?? 0,
      subtitle: "Quote templates",
      icon: <FileText className="h-4 w-4" />,
      color: "bg-violet-50 text-violet-600",
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time overview of business discoveries and your website sales pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="medium" onClick={loadDashboard} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Link
            href="/find-businesses"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Search className="h-4 w-4 mr-2" />
            Find Businesses
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 8 Real Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statItems.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={loading ? "—" : item.value}
            subtitle={item.subtitle}
            icon={item.icon}
            color={item.color}
          />
        ))}
      </div>

      {/* Quick Search Action */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Business Discovery</CardTitle>
          <CardDescription>
            Launch a targeted discovery search in Ghana right from your dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleQuickSearch}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Region
              </label>
              <Select value={quickRegion} onValueChange={setQuickRegion}>
                <SelectTrigger>
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {GHANA_REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                City
              </label>
              <Input
                value={quickCity}
                onChange={(e) => setQuickCity(e.target.value)}
                placeholder="e.g. Kumasi, Accra"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Category
              </label>
              <Select value={quickCategory} onValueChange={setQuickCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {BUSINESS_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">
              <Search className="h-4 w-4 mr-2" />
              Search Ghana
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lead &amp; Discovery Trend (14 Days)</CardTitle>
            <CardDescription>
              Daily businesses discovered and leads saved from database records
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {stats?.discovery_trend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.discovery_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(val: string) => val.slice(5)}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="businesses"
                    name="Businesses"
                    stroke="#36417a"
                    fill="#36417a"
                    fillOpacity={0.15}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    name="Saved Leads"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.15}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                No discovery trend data yet.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business Category Breakdown</CardTitle>
            <CardDescription>
              Top discovered categories and businesses missing websites
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {stats?.category_breakdown?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.category_breakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="category"
                    tick={{ fontSize: 10, fill: "#64748b" }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Total Discovered" fill="#36417a" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="no_website" name="No / Unavailable Site" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                Discover businesses to populate category analytics.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Discoveries</CardTitle>
              <CardDescription>Latest businesses in catalog</CardDescription>
            </div>
            <Link
              href="/find-businesses"
              className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats?.recent_discoveries?.length ? (
              <div className="space-y-3">
                {stats.recent_discoveries.map((b) => (
                  <Link
                    key={b.id}
                    href={`/businesses/${b.id}`}
                    className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0 hover:bg-muted/60 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {b.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {b.category} &bull; {b.city}
                      </p>
                    </div>
                    <WebsiteStatusBadge status={b.website_status} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No businesses discovered yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base">Recent Leads</CardTitle>
              <CardDescription>Latest saved prospects</CardDescription>
            </div>
            <Link
              href="/leads"
              className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {stats?.recent_leads?.length ? (
              <div className="space-y-3">
                {stats.recent_leads.map((lead) => (
                  <Link
                    key={lead.id}
                    href={`/leads/${lead.id}`}
                    className="flex items-center justify-between gap-3 py-2 border-b border-border last:border-0 hover:bg-muted/60 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {lead.name}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {lead.category} &bull; {lead.city}
                      </p>
                    </div>
                    <LeadStatusBadge status={lead.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No saved leads yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest pipeline updates</CardDescription>
          </CardHeader>
          <CardContent>
            {stats?.recent_activities?.length ? (
              <div className="space-y-3">
                {stats.recent_activities.slice(0, 5).map((act) => (
                  <Link
                    key={act.id}
                    href={`/leads/${act.lead_id}`}
                    className="block py-2 border-b border-border last:border-0 hover:bg-muted/60 rounded-lg px-2 -mx-2 transition-colors"
                  >
                    <p className="text-xs font-medium text-foreground line-clamp-2">
                      {act.description}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {new Date(act.created_at).toLocaleString()}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground py-8 text-center">
                No recent activities recorded.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
