"use client"

import Link from "next/link"
import {
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  BookmarkPlus,
  ShieldCheck,
  Eye,
  MessageSquarePlus,
  PhoneCall,
  SlidersHorizontal,
} from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { OpportunityScoreBadge, WebsiteStatusBadge } from "@/components/shared/StatusBadge"
import type { Business } from "@/types"

interface BusinessTableProps {
  businesses: Business[]
  savingId?: string | null
  verifyingId?: string | null
  savedBusinessIds?: Set<string>
  onSaveAsLead: (business: Business) => void
  onVerifyWebsite: (business: Business) => void
  onOpenStatusModal: (business: Business) => void
  onAddNoteAndSave: (business: Business) => void
  onMarkAsContacted: (business: Business) => void
}

export function BusinessTable({
  businesses,
  savingId,
  verifyingId,
  savedBusinessIds,
  onSaveAsLead,
  onVerifyWebsite,
  onOpenStatusModal,
  onAddNoteAndSave,
  onMarkAsContacted,
}: BusinessTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-4 py-3">Business</TableHead>
            <TableHead className="px-4 py-3">Category</TableHead>
            <TableHead className="px-4 py-3">Location</TableHead>
            <TableHead className="px-4 py-3">Contact</TableHead>
            <TableHead className="px-4 py-3">Website</TableHead>
            <TableHead className="px-4 py-3">Website Status</TableHead>
            <TableHead className="px-4 py-3">Score</TableHead>
            <TableHead className="px-4 py-3">Source / Verified</TableHead>
            <TableHead className="px-4 py-3 text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {businesses.map((business) => {
            const isSaved = savedBusinessIds?.has(business.id)
            return (
              <TableRow key={business.id}>
                <TableCell className="px-4 py-3 font-medium">
                  <Link
                    href={`/businesses/${business.id}`}
                    className="text-foreground hover:text-primary hover:underline font-semibold"
                  >
                    {business.name}
                  </Link>
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                  {business.category}
                </TableCell>
                <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    <span>
                      {business.city}, {business.region}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3 text-xs text-muted-foreground space-y-0.5">
                  {business.phone ? (
                    <div className="flex items-center gap-1">
                      <Phone className="h-3 w-3 shrink-0" />
                      <a
                        href={`tel:${business.phone}`}
                        className="text-primary hover:underline truncate max-w-[160px]"
                      >
                        {business.phone}
                      </a>
                    </div>
                  ) : (
                    <span>No phone</span>
                  )}
                  {business.email && (
                    <div className="flex items-center gap-1">
                      <Mail className="h-3 w-3 shrink-0" />
                      <a
                        href={`mailto:${business.email}`}
                        className="text-primary hover:underline truncate max-w-[160px]"
                      >
                        {business.email}
                      </a>
                    </div>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3 text-xs">
                  {business.website ? (
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline max-w-[160px] truncate"
                    >
                      <span className="truncate">{business.website}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <WebsiteStatusBadge status={business.website_status} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <OpportunityScoreBadge score={business.opportunity_score} />
                </TableCell>
                <TableCell className="px-4 py-3 text-xs text-muted-foreground">
                  <div className="font-medium text-foreground">
                    {business.discovery_source}
                  </div>
                  <div>
                    {business.last_verified_at
                      ? new Date(business.last_verified_at).toLocaleDateString()
                      : "Unverified"}
                  </div>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1 flex-wrap">
                    <Link
                      href={`/businesses/${business.id}`}
                      title="View details"
                      className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Button
                      variant="ghost"
                      size="small"
                      className="h-8 w-8 p-0"
                      title="Verify website availability"
                      disabled={verifyingId === business.id}
                      onClick={() => onVerifyWebsite(business)}
                    >
                      <ShieldCheck
                        className={`h-4 w-4 ${
                          verifyingId === business.id ? "animate-pulse text-primary" : ""
                        }`}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      className="h-8 w-8 p-0"
                      title="Update website status manually"
                      onClick={() => onOpenStatusModal(business)}
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      className="h-8 w-8 p-0"
                      title="Add note"
                      onClick={() => onAddNoteAndSave(business)}
                    >
                      <MessageSquarePlus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      className="h-8 w-8 p-0"
                      title="Mark as contacted"
                      onClick={() => onMarkAsContacted(business)}
                    >
                      <PhoneCall className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={isSaved ? "secondary" : "outline"}
                      size="small"
                      disabled={savingId === business.id || isSaved}
                      onClick={() => onSaveAsLead(business)}
                      className="h-8 px-2.5 text-xs"
                    >
                      <BookmarkPlus className="h-3.5 w-3.5 mr-1" />
                      {isSaved ? "Saved" : savingId === business.id ? "Saving..." : "Save Lead"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
