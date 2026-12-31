import { getSupabaseAdmin } from "@/lib/supabase"
import type { Business, DashboardStats, Lead, LeadActivity } from "@/types"

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const admin = getSupabaseAdmin()

  const [
    { data: businesses },
    { data: leads },
    { data: activities },
    { data: teams },
    { data: audits },
    { data: outreachEmails },
    { data: smsMessages },
    { data: scheduledJobs },
    { data: proposals },
  ] = await Promise.all([
    admin
      .from("businesses")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("leads")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1000),
    admin
      .from("lead_activities")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
    admin.from("teams").select("id").eq("owner_id", userId),
    admin.from("website_audits").select("id").eq("user_id", userId),
    admin.from("outreach_emails").select("id").eq("user_id", userId),
    admin.from("sms_messages").select("id").eq("user_id", userId),
    admin.from("scheduled_discovery_jobs").select("id").eq("user_id", userId),
    admin.from("proposal_templates").select("id").eq("user_id", userId),
  ])

  const allBusinesses = (businesses || []) as Business[]
  const allLeads = (leads || []) as Lead[]
  const recentActivities = (activities || []) as LeadActivity[]

  let noWebsite = 0
  let websiteFound = 0
  let needsVerification = 0
  let websiteUnavailable = 0

  const categoryMap = new Map<string, { count: number; no_website: number }>()

  for (const b of allBusinesses) {
    if (b.website_status === "no_website") noWebsite++
    else if (b.website_status === "website_found") websiteFound++
    else if (b.website_status === "needs_verification") needsVerification++
    else if (b.website_status === "website_unavailable") websiteUnavailable++

    const cat = b.category || "Uncategorized"
    const existing = categoryMap.get(cat) || { count: 0, no_website: 0 }
    existing.count += 1
    if (b.website_status === "no_website" || b.website_status === "website_unavailable") {
      existing.no_website += 1
    }
    categoryMap.set(cat, existing)
  }

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, stats]) => ({
      category,
      count: stats.count,
      no_website: stats.no_website,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  const today = new Date()
  const trendMap = new Map<string, { businesses: number; leads: number }>()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    trendMap.set(key, { businesses: 0, leads: 0 })
  }

  for (const b of allBusinesses) {
    const key = b.created_at?.slice(0, 10)
    if (key && trendMap.has(key)) {
      trendMap.get(key)!.businesses += 1
    }
  }
  for (const l of allLeads) {
    const key = l.created_at?.slice(0, 10)
    if (key && trendMap.has(key)) {
      trendMap.get(key)!.leads += 1
    }
  }

  const discoveryTrend = Array.from(trendMap.entries()).map(([date, counts]) => ({
    date,
    businesses: counts.businesses,
    leads: counts.leads,
  }))

  return {
    total_businesses: allBusinesses.length,
    no_website: noWebsite,
    website_found: websiteFound,
    needs_verification: needsVerification,
    website_unavailable: websiteUnavailable,
    total_leads: allLeads.length,
    contacted: allLeads.filter((l) => l.status === "contacted").length,
    interested: allLeads.filter((l) => l.status === "interested").length,
    converted: allLeads.filter((l) => l.status === "converted").length,
    category_breakdown: categoryBreakdown,
    discovery_trend: discoveryTrend,
    recent_discoveries: allBusinesses.slice(0, 5),
    recent_leads: allLeads.slice(0, 5),
    recent_activities: recentActivities,
    total_teams: (teams || []).length,
    total_website_audits: (audits || []).length,
    total_outreach_emails: (outreachEmails || []).length,
    total_sms_messages: (smsMessages || []).length,
    total_scheduled_jobs: (scheduledJobs || []).length,
    total_proposals: (proposals || []).length,
  }
}
