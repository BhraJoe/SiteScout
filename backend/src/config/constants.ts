export interface RegionConfig {
  name: string
  capital: string
  latitude: number
  longitude: number
  majorCities: string[]
}

export const GHANA_REGIONS: RegionConfig[] = [
  { name: "Greater Accra", capital: "Accra", latitude: 5.6037, longitude: -0.1870, majorCities: ["Accra", "Tema", "Madina", "Ashaiman", "Kasoa"] },
  { name: "Ashanti", capital: "Kumasi", latitude: 6.6885, longitude: -1.6244, majorCities: ["Kumasi", "Obuasi", "Ejisu", "Mampong", "Konongo"] },
  { name: "Central", capital: "Cape Coast", latitude: 5.1053, longitude: -1.2466, majorCities: ["Cape Coast", "Winneba", "Elmina", "Mankessim"] },
  { name: "Eastern", capital: "Koforidua", latitude: 6.0941, longitude: -0.2591, majorCities: ["Koforidua", "Nkawkaw", "Nsawam", "Suhum", "Akosombo"] },
  { name: "Western", capital: "Sekondi-Takoradi", latitude: 4.9016, longitude: -1.7831, majorCities: ["Takoradi", "Sekondi", "Tarkwa", "Axim"] },
  { name: "Northern", capital: "Tamale", latitude: 9.4034, longitude: -0.8424, majorCities: ["Tamale", "Yendi", "Savelugu"] },
  { name: "Volta", capital: "Ho", latitude: 6.6101, longitude: 0.4785, majorCities: ["Ho", "Hohoe", "Keta", "Aflao", "Kpando"] },
  { name: "Bono", capital: "Sunyani", latitude: 7.3349, longitude: -2.3123, majorCities: ["Sunyani", "Berekum", "Dormaa Ahenkro"] },
  { name: "Bono East", capital: "Techiman", latitude: 7.5833, longitude: -1.9333, majorCities: ["Techiman", "Kintampo", "Atebubu"] },
  { name: "Western North", capital: "Sefwi Wiawso", latitude: 6.2089, longitude: -2.4896, majorCities: ["Sefwi Wiawso", "Bibiani", "Enchi"] },
  { name: "Ahafo", capital: "Goaso", latitude: 6.8036, longitude: -2.5172, majorCities: ["Goaso", "Bechem", "Hwidiem"] },
  { name: "Oti", capital: "Dambai", latitude: 8.0689, longitude: 0.1786, majorCities: ["Dambai", "Nkwanta", "Jasikan"] },
  { name: "Upper East", capital: "Bolgatanga", latitude: 10.7856, longitude: -0.8514, majorCities: ["Bolgatanga", "Bawku", "Navrongo"] },
  { name: "Upper West", capital: "Wa", latitude: 10.0601, longitude: -2.5099, majorCities: ["Wa", "Tumu", "Lawra"] },
  { name: "Savannah", capital: "Damongo", latitude: 9.0842, longitude: -1.8186, majorCities: ["Damongo", "Salaga", "Bole"] },
  { name: "North East", capital: "Nalerigu", latitude: 10.5269, longitude: -0.3694, majorCities: ["Nalerigu", "Walewale", "Gambaga"] },
]

export const BUSINESS_CATEGORIES: string[] = [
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
]

// Higher commercial-need weight for categories that strongly benefit from a standalone website
export const CATEGORY_ONLINE_NEED_WEIGHTS: Record<string, number> = {
  "Hotels": 15,
  "Restaurants": 14,
  "Real estate agencies": 15,
  "Travel agencies": 15,
  "Construction companies": 14,
  "Professional service providers": 14,
  "Schools": 13,
  "Hospitals and clinics": 14,
  "Car dealerships": 13,
  "Event centres": 13,
  "Fashion boutiques": 12,
  "Fitness centres": 12,
  "Printing companies": 12,
  "Furniture shops": 11,
  "Electronics shops": 11,
  "Beauty salons": 11,
  "Pharmacies": 11,
  "Supermarkets": 10,
  "Clothing stores": 10,
  "Churches": 10,
  "Barbershops": 9,
}

export const WEBSITE_STATUSES = [
  "no_website",
  "website_found",
  "needs_verification",
  "website_unavailable",
] as const

export const LEAD_STATUSES = [
  "new",
  "not_contacted",
  "contacted",
  "interested",
  "follow_up_required",
  "not_interested",
  "converted",
  "lost",
] as const

export const SOCIAL_MEDIA_DOMAINS = [
  "facebook.com",
  "fb.com",
  "instagram.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "tiktok.com",
  "youtube.com",
  "wa.me",
  "whatsapp.com",
]
