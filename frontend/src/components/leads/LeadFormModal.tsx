"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Dialog } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BUSINESS_CATEGORIES,
  GHANA_REGIONS,
  LEAD_STATUS_OPTIONS,
  WEBSITE_STATUS_OPTIONS,
} from "@/lib/constants"
import type { Lead, LeadStatus, WebsiteStatus } from "@/types"

const leadFormSchema = z.object({
  name: z.string().trim().min(1, "Business name is required"),
  category: z.string().trim().min(1, "Category is required"),
  country: z.string().trim().min(1),
  region: z.string().trim().min(1, "Region is required"),
  city: z.string().trim().min(1, "City is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  website: z.string().url("Include https:// or http://").optional().or(z.literal("")),
  website_status: z.enum([
    "no_website",
    "website_found",
    "needs_verification",
    "website_unavailable",
  ]),
  discovery_source: z.string().trim().min(1),
  status: z.enum([
    "new",
    "not_contacted",
    "contacted",
    "interested",
    "follow_up_required",
    "not_interested",
    "converted",
    "lost",
  ]),
  follow_up_date: z.string().optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
})

type LeadFormValues = z.infer<typeof leadFormSchema>

interface LeadFormModalProps {
  open: boolean
  onClose: () => void
  initialLead?: Lead | null
  defaultStatus?: LeadStatus
  onSave: (values: LeadFormValues) => Promise<void>
}

export function LeadFormModal({
  open,
  onClose,
  initialLead,
  defaultStatus = "new",
  onSave,
}: LeadFormModalProps) {
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      category: "Restaurants",
      country: "Ghana",
      region: "Greater Accra",
      city: "Accra",
      address: "",
      phone: "",
      email: "",
      website: "",
      website_status: "no_website",
      discovery_source: "Manual",
      status: defaultStatus,
      follow_up_date: "",
      description: "",
      notes: "",
    },
  })

  useEffect(() => {
    setSubmitError(null)
    if (initialLead) {
      reset({
        name: initialLead.name,
        category: initialLead.category,
        country: initialLead.country || "Ghana",
        region: initialLead.region,
        city: initialLead.city,
        address: initialLead.address || "",
        phone: initialLead.phone || "",
        email: initialLead.email || "",
        website: initialLead.website || "",
        website_status: initialLead.website_status,
        discovery_source: initialLead.discovery_source || "Manual",
        status: initialLead.status,
        follow_up_date: initialLead.follow_up_date
          ? initialLead.follow_up_date.slice(0, 10)
          : "",
        description: initialLead.description || "",
        notes: initialLead.notes || "",
      })
    } else {
      reset({
        name: "",
        category: "Restaurants",
        country: "Ghana",
        region: "Greater Accra",
        city: "Accra",
        address: "",
        phone: "",
        email: "",
        website: "",
        website_status: "no_website",
        discovery_source: "Manual",
        status: defaultStatus,
        follow_up_date: "",
        description: "",
        notes: "",
      })
    }
  }, [initialLead, defaultStatus, open, reset])

  const categoryVal = watch("category")
  const regionVal = watch("region")
  const websiteStatusVal = watch("website_status")
  const statusVal = watch("status")

  const handleFormSubmit = async (values: LeadFormValues) => {
    setSubmitError(null)
    try {
      await onSave({
        ...values,
        follow_up_date: values.follow_up_date
          ? new Date(values.follow_up_date).toISOString()
          : undefined,
      })
      onClose()
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to save lead",
      )
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initialLead ? "Edit Lead" : "Add New Lead"}
      description={
        initialLead
          ? "Update contact information, website status, or follow-up schedule."
          : "Add a business prospect directly into your personal lead pipeline."
      }
      className="max-w-2xl"
    >
      {submitError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="lead-name">Business Name *</Label>
            <Input id="lead-name" {...register("name")} placeholder="e.g. Golden Spoon Kitchen" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Category *</Label>
            <Select
              value={categoryVal}
              onValueChange={(v) => setValue("category", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BUSINESS_CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Region *</Label>
            <Select
              value={regionVal}
              onValueChange={(v) => setValue("region", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {GHANA_REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-city">City *</Label>
            <Input id="lead-city" {...register("city")} placeholder="e.g. Kumasi" />
            {errors.city && <p className="text-xs text-destructive">{errors.city.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-phone">Phone Number</Label>
            <Input id="lead-phone" {...register("phone")} placeholder="+233 24 000 0000" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-email">Email</Label>
            <Input id="lead-email" type="email" {...register("email")} placeholder="info@business.com" />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Website Status</Label>
            <Select
              value={websiteStatusVal}
              onValueChange={(v) => setValue("website_status", v as WebsiteStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WEBSITE_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-website">Website URL</Label>
            <Input id="lead-website" {...register("website")} placeholder="https://example.com" />
            {errors.website && <p className="text-xs text-destructive">{errors.website.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Lead Status</Label>
            <Select
              value={statusVal}
              onValueChange={(v) => setValue("status", v as LeadStatus)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LEAD_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lead-followup">Follow-up Date</Label>
            <Input id="lead-followup" type="date" {...register("follow_up_date")} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lead-address">Address</Label>
          <Input id="lead-address" {...register("address")} placeholder="Street address or landmark" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lead-notes">Notes</Label>
          <Textarea id="lead-notes" {...register("notes")} placeholder="Outreach context, decision-maker info, etc." />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : initialLead ? "Update Lead" : "Create Lead"}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
