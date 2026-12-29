import { NextResponse, type NextRequest } from "next/server"
import { authenticateRequest } from "@/modules/auth/auth.service"
import { getSupabaseAdmin } from "@/lib/supabase"
import { buildLeadsCsv } from "@/modules/leads/lead.service"
import { applyCorsHeaders } from "@/middleware/cors"
import { createErrorResponse } from "@/lib/api-response"

export async function GET(request: NextRequest) {
  const auth = await authenticateRequest(request)
  if (!auth) {
    return createErrorResponse("Unauthorized", 401, "UNAUTHORIZED", request)
  }

  const sp = request.nextUrl.searchParams
  const status = sp.get("status") || undefined
  const websiteStatus = sp.get("website_status") || undefined

  try {
    const admin = getSupabaseAdmin()
    let query = admin
      .from("leads")
      .select(
        "id, name, category, country, region, city, address, phone, email, website, website_status, discovery_source, status, date_discovered, opportunity_score",
      )
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: false })

    if (status) query = query.eq("status", status)
    if (websiteStatus) query = query.eq("website_status", websiteStatus)

    const { data: leads, error } = await query

    if (error) {
      return createErrorResponse(error.message, 500, "EXPORT_ERROR", request)
    }

    const csvContent = buildLeadsCsv(leads || [])
    const dateStamp = new Date().toISOString().split("T")[0]

    const res = new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="sitescout-leads-${dateStamp}.csv"`,
      },
    })

    return applyCorsHeaders(res, request)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "CSV export failed"
    return createErrorResponse(message, 500, "EXPORT_ERROR", request)
  }
}
