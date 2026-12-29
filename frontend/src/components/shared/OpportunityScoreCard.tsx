"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { OpportunityScoreBreakdown } from "@/types"

interface OpportunityScoreCardProps {
  score?: number | null
  breakdown?: OpportunityScoreBreakdown | null
}

const factorLabels: Array<{
  key: keyof OpportunityScoreBreakdown["factors"]
  label: string
  max: number
}> = [
  { key: "website_availability", label: "Website Availability Gap", max: 35 },
  { key: "contact_information", label: "Available Contact Info", max: 20 },
  { key: "business_activity", label: "Business Activity Evidence", max: 20 },
  { key: "social_media_presence", label: "Social Media Presence", max: 10 },
  { key: "online_presence_need", label: "Category Online Need", max: 15 },
]

export function OpportunityScoreCard({
  score,
  breakdown,
}: OpportunityScoreCardProps) {
  const value = breakdown?.score ?? score ?? 0

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">Opportunity Score</CardTitle>
            <CardDescription>
              Digital presence gap &amp; contactability analysis (0–100)
            </CardDescription>
          </div>
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 text-primary font-bold text-xl">
            {value}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {breakdown?.factors ? (
          <div className="space-y-2.5">
            {factorLabels.map((item) => {
              const pts = breakdown.factors[item.key] ?? 0
              const pct = Math.min(100, Math.round((pts / item.max) * 100))
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">{item.label}</span>
                    <span className="text-muted-foreground">
                      {pts} / {item.max}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        {breakdown?.explanation && (
          <p className="text-xs text-muted-foreground leading-relaxed rounded-lg bg-muted p-3 border border-border">
            {breakdown.explanation}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
