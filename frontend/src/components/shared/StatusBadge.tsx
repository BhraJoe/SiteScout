import { Badge } from "@/components/ui/badge"
import { getLeadStatusMeta, getWebsiteStatusMeta } from "@/lib/constants"
import type { LeadStatus, WebsiteStatus } from "@/types"

export function WebsiteStatusBadge({ status }: { status: WebsiteStatus }) {
  const meta = getWebsiteStatusMeta(status)
  return (
    <Badge variant={meta.variant} className="whitespace-nowrap text-[11px]">
      {meta.label}
    </Badge>
  )
}

export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const meta = getLeadStatusMeta(status)
  return (
    <Badge variant={meta.variant} className="whitespace-nowrap text-[11px]">
      {meta.label}
    </Badge>
  )
}

export function OpportunityScoreBadge({ score }: { score?: number | null }) {
  const value = score ?? 0
  const variant =
    value >= 75 ? "success" : value >= 50 ? "warning" : "secondary"
  return (
    <Badge variant={variant} className="whitespace-nowrap text-[11px]">
      {value}/100
    </Badge>
  )
}
