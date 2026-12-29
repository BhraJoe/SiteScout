import { describe, it, expect } from "vitest"
import {
  createLeadSchema,
  createNoteSchema,
  discoverBusinessesSchema,
  loginSchema,
  registerSchema,
  updateWebsiteStatusSchema,
} from "@/lib/validation"

describe("Zod Request Validation Schemas", () => {
  it("validates login and registration payloads", () => {
    expect(loginSchema.safeParse({ email: "dev@agency.gh", password: "secret123" }).success).toBe(true)
    expect(loginSchema.safeParse({ email: "bad-email", password: "123" }).success).toBe(false)
    expect(
      registerSchema.safeParse({
        email: "dev@agency.gh",
        password: "password1",
        full_name: "Ama Boateng",
      }).success,
    ).toBe(true)
  })

  it("validates discovery and website status payloads", () => {
    const disc = discoverBusinessesSchema.safeParse({
      country: "Ghana",
      region: "Ashanti",
      city: "Kumasi",
      category: "Restaurants",
    })
    expect(disc.success).toBe(true)

    expect(
      updateWebsiteStatusSchema.safeParse({ website_status: "no_website" }).success,
    ).toBe(true)
    expect(
      updateWebsiteStatusSchema.safeParse({ website_status: "invalid_status" }).success,
    ).toBe(false)
  })

  it("validates lead creation and notes", () => {
    expect(
      createLeadSchema.safeParse({
        name: "Accra Dental Clinic",
        category: "Hospitals and clinics",
        region: "Greater Accra",
        city: "Accra",
        website_status: "no_website",
        discovery_source: "Google Places",
      }).success,
    ).toBe(true)

    expect(createLeadSchema.safeParse({ name: "" }).success).toBe(false)

    expect(
      createNoteSchema.safeParse({
        lead_id: "550e8400-e29b-41d4-a716-446655440000",
        content: "Called reception, manager available tomorrow.",
      }).success,
    ).toBe(true)
  })
})
