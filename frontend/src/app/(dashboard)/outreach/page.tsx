"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, RefreshCw, Send, Mail as MailIcon, Phone as PhoneIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog } from "@/components/ui/dialog"
import { outreachService } from "@/services/api"
import type { OutreachEmail } from "@/types"
import { LeadStatusBadge } from "@/components/shared/StatusBadge"

export default function OutreachPage() {
  const [emails, setEmails] = useState<OutreachEmail[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [leadId, setLeadId] = useState("")
  const [subject, setSubject] = useState("")
  const [body, setBody] = useState("")
  const [channel, setChannel] = useState<"email" | "whatsapp" | "sms">("email")

  const loadEmails = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await outreachService.list()
      setEmails(res.emails || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load outreach emails")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEmails()
  }, [loadEmails])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await outreachService.create({ lead_id: leadId, subject, body, channel })
      setCreateOpen(false)
      setLeadId("")
      setSubject("")
      setBody("")
      setChannel("email")
      await loadEmails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create outreach email")
    }
  }

  const handleMarkSent = async (id: string) => {
    try {
      await outreachService.markSent(id)
      await loadEmails()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to mark as sent")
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
            Outreach Emails
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI-generated outreach messages for your leads. Draft, send, and track outreach.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Outreach
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {emails.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <MailIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No outreach emails yet. Create your first outreach message for a lead.
            </p>
          </div>
        ) : (
          emails.map((email) => (
            <Card key={email.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  {email.channel === "email" ? (
                    <MailIcon className="h-4 w-4 text-blue-500" />
                  ) : email.channel === "whatsapp" ? (
                    <PhoneIcon className="h-4 w-4 text-green-500" />
                  ) : (
                    <PhoneIcon className="h-4 w-4 text-indigo-500" />
                  )}
                  <CardTitle className="text-sm font-medium">{email.subject}</CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    email.status === "sent"
                      ? "bg-emerald-100 text-emerald-700"
                      : email.status === "failed"
                      ? "bg-red-100 text-red-700"
                      : "bg-slate-100 text-slate-700"
                  }`}>
                    {email.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground">
                  {email.body.slice(0, 200)}{email.body.length > 200 ? "..." : ""}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Lead ID: {email.lead_id}
                  </span>
                  {email.status === "draft" && (
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleMarkSent(email.id)}
                      disabled={loading}
                    >
                      <Send className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
                      Mark Sent
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Outreach Message"
        description="Draft an outreach email or message for a lead."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Lead ID
            </label>
            <Input
              value={leadId}
              onChange={(e) => setLeadId(e.target.value)}
              placeholder="Lead record ID"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Channel
            </label>
            <Select
              value={channel}
              onValueChange={(v) => setChannel(v as "email" | "whatsapp" | "sms")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select channel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Subject
            </label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject line"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Body
            </label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Your outreach message..."
              className="h-48"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Outreach"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
