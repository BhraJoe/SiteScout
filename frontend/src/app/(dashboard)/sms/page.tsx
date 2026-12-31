"use client"

import { useEffect, useState, useCallback } from "react"
import { Plus, RefreshCw, Send, Phone as PhoneIcon } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog } from "@/components/ui/dialog"
import { smsService } from "@/services/api"
import type { SmsMessage } from "@/types"

export default function SmsPage() {
  const [messages, setMessages] = useState<SmsMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [createOpen, setCreateOpen] = useState(false)
  const [leadId, setLeadId] = useState("")
  const [phone, setPhone] = useState("")
  const [message, setMessage] = useState("")

  const loadMessages = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await smsService.list()
      setMessages(res.messages || [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load SMS messages")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await smsService.create({ lead_id: leadId, phone, message })
      setCreateOpen(false)
      setLeadId("")
      setPhone("")
      setMessage("")
      await loadMessages()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create SMS message")
    }
  }

  const handleMarkSent = async (id: string) => {
    try {
      await smsService.markSent(id)
      await loadMessages()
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
            SMS Messages
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Queue and send SMS messages to leads. Requires an SMS provider (e.g. Twilio).
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New SMS
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <PhoneIcon className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-sm text-muted-foreground">
              No SMS messages yet. Queue your first SMS for a lead.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <Card key={msg.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div className="flex items-center gap-2">
                  <PhoneIcon className="h-4 w-4 text-indigo-500" />
                  <CardTitle className="text-sm font-medium">{msg.phone}</CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    msg.status === "sent" || msg.status === "delivered"
                      ? "bg-emerald-100 text-emerald-700"
                      : msg.status === "failed"
                      ? "bg-red-100 text-red-700"
                      : "bg-slate-100 text-slate-700"
                  }`}>
                    {msg.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-muted-foreground break-all">
                  {msg.message}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <span className="text-xs text-muted-foreground">
                    Lead ID: {msg.lead_id}
                  </span>
                  {msg.status === "queued" && (
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleMarkSent(msg.id)}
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
        title="Create SMS Message"
        description="Queue an SMS message for a lead."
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
              Phone Number
            </label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+233 XX XXX XXXX"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">
              Message
            </label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Your SMS message (max 1600 chars)..."
              className="h-48"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Queue SMS"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
