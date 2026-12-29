import type { LeadStatus, WebsiteStatus } from "@/types"

export const GHANA_REGIONS = [
  "Ashanti",
  "Greater Accra",
  "Central",
  "Eastern",
  "Western",
  "Northern",
  "Volta",
  "Bono",
  "Bono East",
  "Western North",
  "Ahafo",
  "Oti",
  "Upper East",
  "Upper West",
  "Savannah",
  "North East",
] as const

export const REGION_CITIES: Record<string, string[]> = {
  "Greater Accra": ["Accra", "Tema", "Madina", "Ashaiman", "Kasoa"],
  Ashanti: ["Kumasi", "Obuasi", "Ejisu", "Mampong", "Konongo"],
  Central: ["Cape Coast", "Winneba", "Elmina", "Mankessim"],
  Eastern: ["Koforidua", "Nkawkaw", "Nsawam", "Suhum", "Akosombo"],
  Western: ["Takoradi", "Sekondi", "Tarkwa", "Axim"],
  Northern: ["Tamale", "Yendi", "Savelugu"],
  Volta: ["Ho", "Hohoe", "Keta", "Aflao", "Kpando"],
  Bono: ["Sunyani", "Berekum", "Dormaa Ahenkro"],
  "Bono East": ["Techiman", "Kintampo", "Atebubu"],
  "Western North": ["Sefwi Wiawso", "Bibiani", "Enchi"],
  Ahafo: ["Goaso", "Bechem", "Hwidiem"],
  Oti: ["Dambai", "Nkwanta", "Jasikan"],
  "Upper East": ["Bolgatanga", "Bawku", "Navrongo"],
  "Upper West": ["Wa", "Tumu", "Lawra"],
  Savannah: ["Damongo", "Salaga", "Bole"],
  "North East": ["Nalerigu", "Walewale", "Gambaga"],
}

export const BUSINESS_CATEGORIES = [
  "Restaurants",
  "Hotels",
  "Schools",
  "Pharmacies",
  "Hospitals and clinics",
  "Supermarkets",
  "Clothing stores",
  "Fashion boutiques",
  "Beauty salons",
  "Barbershops",
  "Construction companies",
  "Real estate agencies",
  "Car dealerships",
  "Churches",
  "Event centres",
  "Travel agencies",
  "Professional service providers",
  "Electronics shops",
  "Furniture shops",
  "Fitness centres",
  "Printing companies",
] as const

export const DISCOVERY_SOURCES = [
  "OpenStreetMap",
  "Google Places",
  "BusinessGhana",
  "Yellow Pages Ghana",
  "GhanaYello",
] as const

export const WEBSITE_STATUS_OPTIONS: Array<{
  value: WebsiteStatus
  label: string
  variant: "error" | "success" | "warning" | "info"
}> = [
  { value: "no_website", label: "No Website Listed", variant: "error" },
  { value: "website_found", label: "Website Found", variant: "success" },
  { value: "needs_verification", label: "Needs Verification", variant: "warning" },
  { value: "website_unavailable", label: "Website Unavailable", variant: "info" },
]

export const LEAD_STATUS_OPTIONS: Array<{
  value: LeadStatus
  label: string
  variant: "default" | "secondary" | "success" | "warning" | "error" | "info"
}> = [
  { value: "new", label: "New", variant: "info" },
  { value: "not_contacted", label: "Not Contacted", variant: "secondary" },
  { value: "contacted", label: "Contacted", variant: "warning" },
  { value: "interested", label: "Interested", variant: "default" },
  { value: "follow_up_required", label: "Follow-up Required", variant: "warning" },
  { value: "not_interested", label: "Not Interested", variant: "secondary" },
  { value: "converted", label: "Converted", variant: "success" },
  { value: "lost", label: "Lost", variant: "error" },
]

export function getWebsiteStatusMeta(status: WebsiteStatus) {
  return (
    WEBSITE_STATUS_OPTIONS.find((item) => item.value === status) || {
      value: status,
      label: status.replace(/_/g, " "),
      variant: "warning" as const,
    }
  )
}

export function getLeadStatusMeta(status: LeadStatus) {
  return (
    LEAD_STATUS_OPTIONS.find((item) => item.value === status) || {
      value: status,
      label: status.replace(/_/g, " "),
      variant: "secondary" as const,
    }
  )
}
