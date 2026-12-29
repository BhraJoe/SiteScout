export function getSupabaseUrl(): string {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || ""
}

export function getSupabaseAnonKey(): string {
  return process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || ""
}

export function getGooglePlacesApiKey(): string {
  return process.env.GOOGLE_PLACES_API_KEY || ""
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.FRONTEND_URL || "http://localhost:3000"
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
}
