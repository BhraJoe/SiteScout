"use client"

import { useCallback, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Building2,
  Globe,
  GlobeLock,
  Search,
  Sparkles,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ChevronRight,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react"
import { cn } from "@/components/ui/utils"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BUSINESS_CATEGORIES, GHANA_REGIONS, getWebsiteStatusMeta } from "@/lib/constants"
import type { Business, WebsiteStatus } from "@/types"

const MOCK_BUSINESSES: Business[] = [
  {
    id: "b1",
    name: "Kumasi Spice House",
    category: "Restaurants",
    country: "Ghana",
    region: "Ashanti",
    city: "Kumasi",
    address: "Adum, Kumasi",
    phone: "+233 24 123 4567",
    email: "info@kumaispice.example",
    website: null,
    website_status: "no_website",
    discovery_source: "Google Places",
    description: "Authentic Ashanti cuisine in the heart of Adum.",
    rating: 4.6,
    user_rating_count: 214,
    opportunity_score: 92,
    opportunity_breakdown: {
      score: 92,
      factors: {
        website_availability: 25,
        contact_information: 20,
        business_activity: 18,
        social_media_presence: 15,
        online_presence_need: 14,
      },
      explanation: "Strong foot traffic and ratings with no standalone website — high outreach priority.",
    },
    website_check_details: {
      url: null,
      isSocialOnly: false,
      httpStatus: null,
      reachable: false,
      reason: "No website found across search indexes.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b2",
    name: "Coastal Stays Boutique Hotel",
    category: "Hotels",
    country: "Ghana",
    region: "Central",
    city: "Cape Coast",
    address: "Cape Coast Castle Road",
    phone: "+233 33 202 8891",
    email: null,
    website: "https://coastalstays.example",
    website_status: "website_found",
    discovery_source: "OpenStreetMap",
    description: "Seafront boutique hotel near Cape Coast Castle.",
    rating: 4.4,
    user_rating_count: 89,
    opportunity_score: 41,
    opportunity_breakdown: {
      score: 41,
      factors: {
        website_availability: 5,
        contact_information: 12,
        business_activity: 10,
        social_media_presence: 8,
        online_presence_need: 6,
      },
      explanation: "Already has a functioning website — lower immediate outreach priority.",
    },
    website_check_details: {
      url: "https://coastalstays.example",
      isSocialOnly: false,
      httpStatus: 200,
      reachable: true,
      reason: "Website is reachable and responding.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b3",
    name: "Accra Beauty Bar",
    category: "Beauty salons",
    country: "Ghana",
    region: "Greater Accra",
    city: "Accra",
    address: "Osu, Accra",
    phone: "+233 55 111 2233",
    email: "hello@accrabeauty.example",
    website: null,
    website_status: "needs_verification",
    discovery_source: "GhanaYello",
    description: "Lash and nail studio serving Osu and East Legon.",
    rating: 4.8,
    user_rating_count: 156,
    opportunity_score: 76,
    opportunity_breakdown: {
      score: 76,
      factors: {
        website_availability: 15,
        contact_information: 22,
        business_activity: 16,
        social_media_presence: 14,
        online_presence_need: 9,
      },
      explanation: "High ratings and strong social presence; verification pending.",
    },
    website_check_details: {
      url: null,
      isSocialOnly: true,
      httpStatus: null,
      reachable: false,
      reason: "Only social media profiles detected; standalone site unverified.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b4",
    name: "Northern Motors",
    category: "Car dealerships",
    country: "Ghana",
    region: "Northern",
    city: "Tamale",
    address: "Tamale Central Market",
    phone: "+233 71 444 5566",
    email: null,
    website: null,
    website_status: "no_website",
    discovery_source: "Yellow Pages Ghana",
    description: "Trusted vehicle dealership serving the Northern region.",
    rating: 4.1,
    user_rating_count: 67,
    opportunity_score: 88,
    opportunity_breakdown: {
      score: 88,
      factors: {
        website_availability: 25,
        contact_information: 18,
        business_activity: 17,
        social_media_presence: 14,
        online_presence_need: 14,
      },
      explanation: "No website listed despite steady inventory turnover — strong cold-outreach fit.",
    },
    website_check_details: {
      url: null,
      isSocialOnly: false,
      httpStatus: null,
      reachable: false,
      reason: "No website found across search indexes.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b5",
    name: "West End Pharmacy",
    category: "Pharmacies",
    country: "Ghana",
    region: "Western",
    city: "Takoradi",
    address: "Market Circle, Takoradi",
    phone: "+233 39 202 9911",
    email: null,
    website: null,
    website_status: "no_website",
    discovery_source: "OpenStreetMap",
    description: "Community pharmacy open seven days a week in Takoradi.",
    rating: 4.7,
    user_rating_count: 112,
    opportunity_score: 84,
    opportunity_breakdown: {
      score: 84,
      factors: {
        website_availability: 25,
        contact_information: 20,
        business_activity: 15,
        social_media_presence: 12,
        online_presence_need: 12,
      },
      explanation: "High-frequency essential service with no online presence.",
    },
    website_check_details: {
      url: null,
      isSocialOnly: false,
      httpStatus: null,
      reachable: false,
      reason: "No website found across search indexes.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b6",
    name: "Savannah Printworks",
    category: "Printing companies",
    country: "Ghana",
    region: "Savannah",
    city: "Damongo",
    address: "Damongo Township",
    phone: "+233 74 555 6677",
    email: "print@savannah.example",
    website: "https://savannahprint.example",
    website_status: "website_unavailable",
    discovery_source: "BusinessGhana",
    description: "Commercial printing and branding for Damongo businesses.",
    rating: null,
    user_rating_count: null,
    opportunity_score: 63,
    opportunity_breakdown: {
      score: 63,
      factors: {
        website_availability: 5,
        contact_information: 20,
        business_activity: 14,
        social_media_presence: 12,
        online_presence_need: 12,
      },
      explanation: "Domain registered but site currently unreachable.",
    },
    website_check_details: {
      url: "https://savannahprint.example",
      isSocialOnly: false,
      httpStatus: 503,
      reachable: false,
      reason: "Domain resolves but site is temporarily unavailable.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b7",
    name: "Oti Treks & Tours",
    category: "Travel agencies",
    country: "Ghana",
    region: "Oti",
    city: "Dambai",
    address: "Dambai Lake Front",
    phone: "+233 25 333 4499",
    email: null,
    website: null,
    website_status: "no_website",
    discovery_source: "Google Places",
    description: "Eco-tourism and lake expeditions around Lake Volta.",
    rating: 4.9,
    user_rating_count: 43,
    opportunity_score: 90,
    opportunity_breakdown: {
      score: 90,
      factors: {
        website_availability: 25,
        contact_information: 18,
        business_activity: 16,
        social_media_presence: 15,
        online_presence_need: 16,
      },
      explanation: "Top-rated tourism operator with zero website presence — prime conversion target.",
    },
    website_check_details: {
      url: null,
      isSocialOnly: false,
      httpStatus: null,
      reachable: false,
      reason: "No website found across search indexes.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "b8",
    name: "East Realty Group",
    category: "Real estate agencies",
    country: "Ghana",
    region: "Eastern",
    city: "Koforidua",
    address: "Koforidua Central",
    phone: "+233 81 222 3344",
    email: "sales@eastrealty.example",
    website: "https://eastrealty.example",
    website_status: "website_found",
    discovery_source: "OpenStreetMap",
    description: "Residential and commercial listings across Eastern Ghana.",
    rating: 4.2,
    user_rating_count: 58,
    opportunity_score: 38,
    opportunity_breakdown: {
      score: 38,
      factors: {
        website_availability: 5,
        contact_information: 14,
        business_activity: 8,
        social_media_presence: 6,
        online_presence_need: 5,
      },
      explanation: "Established web presence; monitor for listing refresh opportunities.",
    },
    website_check_details: {
      url: "https://eastrealty.example",
      isSocialOnly: false,
      httpStatus: 200,
      reachable: true,
      reason: "Website is reachable and responding.",
      checkedAt: new Date().toISOString(),
    },
    last_verified_at: new Date().toISOString(),
    created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
    updated_at: new Date().toISOString(),
  },
]

interface DiscoveryPageProps {
  initialBusinesses?: Business[]
}

export default function DiscoveryPage({
  initialBusinesses,
}: DiscoveryPageProps = {}) {
  const [query, setQuery] = useState("")
  const [region, setRegion] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [status, setStatus] = useState<WebsiteStatus | null>(null)
  const [sortBy, setSortBy] = useState<"opportunity_score" | "created_at" | "name">("opportunity_score")
  const [onlyNoWebsite, setOnlyNoWebsite] = useState(true)

  const businesses = useMemo(() => {
    let list = [...(initialBusinesses ?? MOCK_BUSINESSES)]

    if (query) {
      const q = query.toLowerCase()
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.city.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q),
      )
    }

    if (region) list = list.filter((b) => b.region === region)
    if (category) list = list.filter((b) => b.category === category)
    if (status) list = list.filter((b) => b.website_status === status)
    if (onlyNoWebsite) list = list.filter((b) => b.website_status === "no_website")

    list.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name)
      if (sortBy === "created_at")
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      return ((b.opportunity_score ?? 0) - (a.opportunity_score ?? 0)) ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    return list
  }, [query, region, category, status, sortBy, onlyNoWebsite, initialBusinesses])

  const noWebsiteCount = useMemo(
    () => businesses.filter((b) => b.website_status === "no_website").length,
    [businesses],
  )
  const avgScore = useMemo(() => {
    const scores = businesses.map((b) => b.opportunity_score ?? 0).filter(Boolean)
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0
  }, [businesses])

  const handleSortChange = useCallback((value: string) => {
    setSortBy(value as "opportunity_score" | "created_at" | "name")
  }, [])

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary to-primary/90 p-6 md:p-8 text-primary-foreground shadow-glow">
        <div className="absolute inset-0 -z-10 opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
              Discovery Center
            </h1>
            <p className="text-sm md:text-base opacity-90 mt-1">
              Find Ghana businesses without a website and turn them into website projects.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto md:w-auto">
            <Input
              placeholder="Search business, city, or category…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full sm:w-64 bg-white/10 border-white/20 text-white placeholder-white/60 focus:ring-primary focus:border-white"
            />
            <Button className="w-full sm:w-auto flex items-center gap-2">
              <Search className="h-4 w-4" />
              Search
            </Button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-xs opacity-85">
          <span className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            {noWebsiteCount} high-opportunity leads
          </span>
          <span className="flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-white" />
            Avg. opportunity score: {avgScore}
          </span>
          <span className="flex items-center gap-1">
            <GlobeLock className="h-3 w-3" />
            All 16 regions covered
          </span>
        </div>
      </section>

      {/* Filters */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between p-5 space-y-0 pb-2">
          <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Filters
          </CardTitle>
          <Button
            variant="outline"
            size="small"
            onClick={() => {
              setQuery("")
              setRegion(null)
              setCategory(null)
              setStatus(null)
              setSortBy("opportunity_score")
              setOnlyNoWebsite(true)
            }}
            className="h-8 px-2"
          >
            Reset
          </Button>
        </CardHeader>
        <CardContent className="p-5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Region</label>
              <Select value={region ?? ""} onValueChange={(v) => setRegion(v || null)}>
                <SelectTrigger className="h-9">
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
              <label className="text-xs font-medium text-muted-foreground">Category</label>
              <Select value={category ?? ""} onValueChange={(v) => setCategory(v || null)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All categories</SelectItem>
                  {BUSINESS_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Website status</label>
              <Select value={status ?? ""} onValueChange={(v) => setStatus((v || null) as WebsiteStatus | null)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Any status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Any status</SelectItem>
                  {[...WEBSITE_STATUS_OPTIONS].map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Sort by</label>
              <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder={sortBy} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="opportunity_score">Opportunity score</SelectItem>
                  <SelectItem value="created_at">Newest first</SelectItem>
                  <SelectItem value="name">Name (A–Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 flex items-end">
              <label className="text-xs font-medium text-muted-foreground mr-2">
                No website only
              </label>
              <Button
                variant={onlyNoWebsite ? "default" : "outline"}
                size="small"
                onClick={() => setOnlyNoWebsite((prev) => !prev)}
                className="h-9 w-9 rounded-lg p-0 justify-center"
              >
                {onlyNoWebsite ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatMiniCard
          title="Businesses in catalog"
          value={businesses.length}
          icon={<Building2 className="h-4 w-4" />}
        />
        <StatMiniCard
          title="No website listed"
          value={noWebsiteCount}
          icon={<GlobeLock className="h-4 w-4" />}
        />
        <StatMiniCard
          title="Avg. opportunity score"
          value={avgScore}
          icon={<TrendingUp className="h-4 w-4" />}
        />
      </div>

      {/* Results grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {businesses.length ? (
          businesses.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center rounded-2xl border-2 border-dashed border-border bg-muted/50">
            <Globe className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
            <h3 className="text-base font-medium text-foreground">No matching businesses</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Try adjusting your region, category, or status filters.
            </p>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <section className="rounded-2xl border border-border bg-secondary p-6 md:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div>
            <h2 className="text-xl font-bold text-foreground">Ready to reach out?</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Save high-opportunity businesses to your lead pipeline and start
              sending website proposals from your dashboard.
            </p>
          </div>
          <Link
            href="/leads"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Open lead pipeline <ArrowUpRight className="h-3.5 w-3.5 ml-2" />
          </Link>
        </div>
      </section>
    </div>
  )
}

function StatMiniCard({ title, value, icon }: { title: string; value: number | string; icon: React.ReactNode }) {
  return (
    <Card className="overflow-hidden relative">
      <div className="absolute -top-1 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/60 to-transparent" />
      <div className="absolute top-0 right-0 p-4 opacity-10">{icon}</div>
      <CardContent className="p-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
        <div className="text-2xl font-bold text-foreground mt-1">{value}</div>
      </CardContent>
    </Card>
  )
}

const WEBSITE_STATUS_OPTIONS = [
  { value: "no_website" as const, label: "No website", variant: "error" as const },
  { value: "website_found" as const, label: "Website found", variant: "success" as const },
  { value: "needs_verification" as const, label: "Needs verification", variant: "warning" as const },
  { value: "website_unavailable" as const, label: "Unavailable", variant: "info" as const },
]

function BusinessCard({ business }: { business: Business }) {
  const router = useRouter()
  const meta = getWebsiteStatusMeta(business.website_status)
  const score = business.opportunity_score ?? 0
  const scoreColor =
    score >= 80 ? "text-emerald-600 bg-emerald-50" : score >= 60 ? "text-amber-600 bg-amber-50" : "text-red-600 bg-red-50"

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-200 group border border-border">
      <div className="relative h-48 bg-muted/60">
        <div className="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur text-[10px] font-bold text-foreground uppercase tracking-tighter">
          {business.rating && (
            <>
              <span className="text-yellow-500">★</span> {business.rating}
            </>
          )}
        </div>
        <Badge
          variant={meta.variant}
          className="absolute top-2 right-2 z-10 text-xs uppercase tracking-tighter"
        >
          {meta.label}
        </Badge>
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-t from-primary/60 to-transparent" />
      </div>
      <CardContent className="p-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <Link
                href={`/businesses/${business.id}`}
                className="text-lg font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1"
              >
                {business.name}
              </Link>
              <p className="text-xs text-muted-foreground truncate">
                {business.category} &bull; {business.city}, {business.region}
              </p>
            </div>
            <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs", scoreColor)}>
              {score}
            </div>
          </div>
          {business.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{business.description}</p>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            <span className="line-clamp-1">{business.city}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {business.phone ? (
              <>
                <Phone className="h-3.5 w-3.5" />
                <span className="truncate">{business.phone}</span>
              </>
            ) : (
              <span className="italic">No phone</span>
            )}
          </div>
          <Button
            variant="outline"
            size="small"
            onClick={() => router.push(`/leads?business=${business.id}`)}
            className="ml-auto px-2 py-1.5 text-xs"
          >
            Save to leads <ChevronRight className="h-3 w-3 ml-1" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}
