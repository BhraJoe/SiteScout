"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  LayoutGrid,
  Mail,
  Phone,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { integrationService } from "@/services/api"

type HealthStatus = {
  status: string
  timestamp: string
  services: { supabase: boolean; google_places: boolean }
}

const features = [
  {
    icon: LayoutGrid,
    title: "Multi-Source Discovery",
    description:
      "Search all 16 regions of Ghana and 21 business categories using Google Places and open data, with transparent source tracking.",
  },
  {
    icon: ShieldCheck,
    title: "Live Website Verification",
    description:
      "Detect missing, unreachable, or social-only links without false assumptions. Verify availability live and score each business 0–100.",
  },
  {
    icon: Users,
    title: "Lead & Outreach CRM",
    description:
      "Save prospects to a private pipeline, log contact attempts, schedule follow-ups, and export clean CSV reports anytime.",
  },
]

const stats = [
  { value: "16", label: "Regions covered" },
  { value: "21+", label: "Business categories" },
  { value: "0–100", label: "Opportunity score" },
]

const steps = [
  {
    title: "Discover",
    description:
      "Browse businesses across Ghana by region and category, filtered by those without a standalone website.",
  },
  {
    title: "Verify",
    description:
      "Run live HTTP checks and score each opportunity transparently so you know which leads are worth pursuing.",
  },
  {
    title: "Convert",
    description:
      "Save leads to your pipeline, log outreach, and export CSV reports to close your first website clients.",
  },
]

export default function Home() {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const loading = health === null && error === null

  useEffect(() => {
    let mounted = true
    integrationService.healthCheck()
      .then((data) => {
        if (mounted) setHealth(data)
      })
      .catch((err: unknown) => {
        if (mounted) setError(err instanceof Error ? err.message : "Failed to load API health status")
      })
    return () => {
      mounted = false
    }
  }, [])

  const statusVariant =
    health?.status === "healthy" ? "success" : health?.status === "degraded" ? "warning" : "error"
  const statusLabel = health?.status
    ? health.status.charAt(0).toUpperCase() + health.status.slice(1)
    : "—"

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <nav className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20">
                SS
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground">
                SiteScout
              </span>
            </Link>
            <div className="flex items-center gap-4 sm:gap-6">
              <Link
                href="/find-businesses"
                className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Find Businesses
              </Link>
              <Link
                href="/dashboard"
                className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/login"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-6">
            API health check failed: {error}
          </div>
        </div>
      )}

      <section className="relative overflow-hidden pt-14 pb-28 lg:pt-24 lg:pb-36">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-primary mb-8">
              <Globe2 className="h-3.5 w-3.5" />
              Built for web developers & digital agencies in Ghana
            </div>
            <h1 className="text-5xl sm:text-7xl font-bold tracking-tight text-foreground mb-8 leading-[1.05]">
              Discover businesses <br />
              <span className="gradient-text">without websites.</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              SiteScout helps you find real businesses across Ghana that lack a standalone
              website, verify their online presence, score opportunities transparently, and
              manage outreach in one private pipeline.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 hover:shadow-primary/30"
              >
                Start discovering free
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl border border-border bg-background text-sm font-semibold text-foreground hover:bg-secondary transition-colors shadow-sm"
              >
                Sign in to workspace
              </Link>
            </div>
            <div className="mt-12 flex items-center justify-center gap-6 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span>API status: {loading ? "Checking…" : statusLabel}</span>
              </div>
              <span className="h-px w-px bg-border mx-2" />
              <span>Ghana &bull; All 16 regions</span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-6">
              Everything you need to win your first clients
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Verified data, live checks, transparent scoring, and a private lead pipeline —
              built specifically for the Ghana market.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="overflow-hidden hover:shadow-xl transition-shadow group">
                <div className="h-11 w-11 rounded-xl bg-accent flex items-center justify-center text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors mb-6">
                  <feature.icon className="h-5 w-5" />
                </div>
                <CardHeader>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="pb-6">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32 bg-muted">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-8">
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                From discovery to signed client
              </h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Every workflow is backed by verified data sources, live HTTP website checks,
                and private lead tracking.
              </p>
              <div className="space-y-5">
                {steps.map((step, i) => (
                  <div key={step.title} className="flex items-start gap-4">
                    <div className="flex-shrink-0 h-9 w-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{step.title}</h3>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary rounded-2xl blur-3xl opacity-20" />
                <Card className="relative z-10 p-8 shadow-xl">
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    {stats.map((stat) => (
                      <div key={stat.value}>
                        <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                        <div className="text-xs text-muted-foreground">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-background p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center text-green-700">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-foreground">24 businesses found this week</span>
                    </div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
                        <Star className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-foreground">92 avg opportunity score</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
                        <Clock className="h-4 w-4" />
                      </div>
                      <span className="font-semibold text-foreground">15 outreach messages logged</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-primary overflow-hidden p-8 sm:p-12 md:flex md:items-center md:justify-between gap-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-bold text-primary-foreground mb-4">
                Ready to find your first clients?
              </h2>
              <p className="text-primary-foreground/90">
                Join developers and agencies growing their web design business in Ghana.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-primary-foreground text-primary font-semibold hover:opacity-90 transition-colors"
              >
                Get started free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
              SS
            </div>
            <span className="font-semibold text-foreground">SiteScout</span>
          </div>
          <p>Initial market: Ghana &bull; Expandable globally</p>
        </div>
      </footer>

      {/* API health card */}
      <section className="border-t border-border bg-background py-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-sm flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Backend API Health
                </CardTitle>
                <CardDescription>
                  {loading
                    ? "Checking /api/v1/integrations/health…"
                    : error
                      ? `Health check unavailable: ${error}`
                      : `Status: ${statusLabel} &bull; ${new Date(health!.timestamp).toLocaleString()}`}
                </CardDescription>
              </div>
              <Badge variant={statusVariant} className="whitespace-nowrap">
                {statusLabel}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className={`w-2 h-2 rounded-full ${
                    health
                      ? health.services.supabase
                        ? "bg-green-500"
                        : "bg-red-500"
                      : "bg-gray-400"
                  }`} />
                  <span className="text-muted-foreground">Supabase</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {loading
                      ? "Checking"
                      : error
                        ? "Unavailable"
                        : health?.services?.supabase
                          ? "Configured"
                          : "Not configured"}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className={`w-2 h-2 rounded-full ${
                    health
                      ? health.services.google_places
                        ? "bg-green-500"
                        : "bg-red-500"
                      : "bg-gray-400"
                  }`} />
                  <span className="text-muted-foreground">Google Places</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {loading
                      ? "Checking"
                      : error
                        ? "Unavailable"
                        : health?.services?.google_places
                          ? "Configured"
                          : "Not configured"}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}
