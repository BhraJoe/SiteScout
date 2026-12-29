import { z } from "zod"
import { LEAD_STATUSES, WEBSITE_STATUSES } from "@/config/constants"

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  full_name: z.string().trim().min(1).max(120).optional(),
  country: z.string().trim().min(1).max(80).default("Ghana"),
})

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
})

export const updateProfileSchema = z.object({
  full_name: z.string().trim().min(1, "Full name is required").max(120).optional(),
  country: z.string().trim().min(1).max(80).optional(),
  avatar_url: z.string().url("Invalid avatar URL").optional().or(z.literal("")),
})

// Business schemas
export const listBusinessesSchema = z.object({
  country: z.string().optional(),
  region: z.string().optional(),
  city: z.string().optional(),
  category: z.string().optional(),
  name: z.string().optional(),
  website_status: z.enum(WEBSITE_STATUSES).optional(),
  discovery_source: z.string().optional(),
  sort_by: z
    .enum(["created_at", "opportunity_score", "name", "last_verified_at"])
    .default("created_at"),
  sort_order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(20),
})

export const discoverBusinessesSchema = z.object({
  country: z.string().default("Ghana"),
  region: z.string().optional(),
  city: z.string().optional(),
  category: z.string().optional(),
  name: z.string().optional(),
  website_status: z.enum(WEBSITE_STATUSES).optional(),
  discovery_source: z.string().optional(),
  page_token: z.string().optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(20).default(20),
})

export const updateWebsiteStatusSchema = z.object({
  website_status: z.enum(WEBSITE_STATUSES),
  website: z
    .string()
    .trim()
    .url("Please enter a valid URL starting with http:// or https://")
    .optional()
    .or(z.literal("")),
})

// Lead schemas
export const createLeadSchema = z.object({
  business_id: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(1, "Business name is required").max(200),
  category: z.string().trim().min(1, "Category is required").max(120),
  country: z.string().trim().default("Ghana"),
  region: z.string().trim().min(1, "Region is required").max(120),
  city: z.string().trim().min(1, "City is required").max(120),
  address: z.string().trim().max(300).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  email: z.string().trim().email("Invalid email").optional().or(z.literal("")).nullable(),
  website: z.string().trim().url("Invalid website URL").optional().or(z.literal("")).nullable(),
  website_status: z.enum(WEBSITE_STATUSES).default("needs_verification"),
  discovery_source: z.string().trim().min(1, "Discovery source is required").default("Manual"),
  description: z.string().trim().max(2000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  status: z.enum(LEAD_STATUSES).default("new"),
  follow_up_date: z.string().optional().nullable(),
  opportunity_score: z.number().min(0).max(100).optional().nullable(),
})

export const updateLeadSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  category: z.string().trim().min(1).max(120).optional(),
  country: z.string().trim().min(1).max(80).optional(),
  region: z.string().trim().min(1).max(120).optional(),
  city: z.string().trim().min(1).max(120).optional(),
  address: z.string().trim().max(300).optional().nullable(),
  phone: z.string().trim().max(60).optional().nullable(),
  email: z.string().trim().email().optional().or(z.literal("")).nullable(),
  website: z.string().trim().url().optional().or(z.literal("")).nullable(),
  website_status: z.enum(WEBSITE_STATUSES).optional(),
  description: z.string().trim().max(2000).optional().nullable(),
  notes: z.string().trim().max(2000).optional().nullable(),
  status: z.enum(LEAD_STATUSES).optional(),
  follow_up_date: z.string().optional().nullable(),
})

export const updateLeadStatusSchema = z.object({
  status: z.enum(LEAD_STATUSES),
})

// Activity schemas
export const createNoteSchema = z.object({
  lead_id: z.string().uuid("Invalid lead ID"),
  content: z.string().trim().min(1, "Note content is required").max(2000),
})

export const recordContactSchema = z.object({
  lead_id: z.string().uuid("Invalid lead ID"),
  channel: z.enum(["phone", "email", "whatsapp", "in_person", "other"]).default("phone"),
  notes: z.string().trim().max(1000).optional(),
})

export const recordFollowUpSchema = z.object({
  lead_id: z.string().uuid("Invalid lead ID"),
  follow_up_date: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
})
