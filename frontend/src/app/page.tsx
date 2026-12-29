import Link from "next/link"
import { Search, ShieldCheck, TrendingUp, ArrowRight, Globe2, Building2 } from "lucide-react"

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="border-b border-border bg-background/90 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-sm">
                SS
              </div>
              <span className="font-bold text-xl tracking-tight text-foreground">
                SiteScout
              </span>
            </Link>
            <div className="flex items-center gap-4 sm:gap-6">
              <Link
                href="/dashboard"
                className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/find-businesses"
                className="hidden sm:inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Find Businesses
              </Link>
              <Link
                href="/login"
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
              >
                Get started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <section className="relative pt-16 pb-24 lg:pt-28 lg:pb-32 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs font-medium text-primary mb-6">
              <Globe2 className="h-3.5 w-3.5" />
              Built for Web Developers & Digital Agencies in Ghana
            </div>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-foreground mb-6 leading-tight">
              Discover businesses without websites. Turn gaps into clients.
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              SiteScout helps web developers and digital agencies find real businesses
              across Ghana that lack a standalone website, verify their online presence,
              score opportunities transparently, and manage outreach in one pipeline.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors shadow-md"
              >
                Start discovering free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-border bg-background text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
              >
                Sign in to workspace
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-muted py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-foreground mb-3">
              From discovery to signed client
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Every workflow is backed by verified data sources, live HTTP website checks,
              and private lead tracking.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-7 rounded-2xl border border-border bg-background shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">1. Multi-Source Discovery</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Search across all 16 regions of Ghana and 21 business categories using
                official APIs like Google Places, with transparent source tracking.
              </p>
            </div>
            <div className="p-7 rounded-2xl border border-border bg-background shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">2. Website Verification</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Detect missing, unreachable, or social-only links without false
                assumptions. Verify availability live and score each business 0–100.
              </p>
            </div>
            <div className="p-7 rounded-2xl border border-border bg-background shadow-sm">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-5">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">3. Lead & Outreach CRM</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Save prospects to your personal pipeline, log contact attempts,
                schedule follow-ups, and export clean CSV reports anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-background py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span>SiteScout &mdash; Business Discovery & Website Opportunity Finder</span>
          </div>
          <span>Initial Market: Ghana &bull; Expandable Globally</span>
        </div>
      </footer>
    </div>
  )
}
