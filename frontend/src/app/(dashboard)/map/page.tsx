"use client"

import { useEffect, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet"
import "leaflet/dist/leaflet.css"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { businessService } from "@/services/api"
import type { Business } from "@/types"
import { MapPin, Search, RefreshCw, Map, Satellite, Cube } from "lucide-react"
import { BUSINESS_CATEGORIES, GHANA_REGIONS } from "@/lib/constants"

const REGION_CENTERS: Record<string, [number, number]> = {
  "Greater Accra": [5.6037, -0.1870],
  Ashanti: [6.6885, -1.6244],
  Central: [5.1053, -1.2466],
  Eastern: [6.0941, -0.2591],
  Western: [4.9016, -1.7831],
  Northern: [9.4034, -0.8424],
  Volta: [6.6101, 0.4785],
  Bono: [7.3349, -2.3123],
  "Bono East": [7.5833, -1.9333],
  "Western North": [6.2089, -2.4896],
  Ahafo: [6.8036, -2.5172],
  Oti: [8.0689, 0.1786],
  "Upper East": [10.7856, -0.8514],
  "Upper West": [10.0601, -2.5099],
  Savannah: [9.0842, -1.8186],
  "North East": [10.5269, -0.3694],
}

function MarkerCluster() {
  return null
}

export default function MapPage() {
  const [region, setRegion] = useState<string>("all")
  const [category, setCategory] = useState<string>("all")
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(false)
  const [center, setCenter] = useState<[number, number]>([5.6037, -0.1870])
  const [zoom, setZoom] = useState(7)

  const loadBusinesses = async () => {
    setLoading(true)
    try {
      const res = await businessService.list({
        country: "Ghana",
        region: region === "all" ? undefined : region,
        category: category === "all" ? undefined : category,
        sort_by: "opportunity_score",
        sort_order: "desc",
        limit: 100,
      })
      const results = res.businesses || []
      setBusinesses(results)

      const bizWithCoords = results.filter(
        (b) => typeof b.latitude === "number" && typeof b.longitude === "number",
      )
      if (bizWithCoords.length > 0) {
        const first = bizWithCoords[0]
        setCenter([first.latitude!, first.longitude!])
        setZoom(11)
      }
    } catch {
      // handled silently
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBusinesses()
  }, [region, category])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="h-16 border-b border-background flex items-center justify-between px-6 bg-background relative z-[1100]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <MapPin className="h-4 w-4" />
            <span>Discovery Map — Ghana</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-64">
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select region">
                    {region === "all" ? "All regions" : region}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All regions</SelectItem>
                  {GHANA_REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-64">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All categories">
                    {category === "all" ? "All categories" : category}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {BUSINESS_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={loadBusinesses}
              size="small"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>
        <div className="text-xs text-muted-foreground">
          {businesses.length} businesses on map
        </div>
      </div>

      <div className="flex-1 relative">
        <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {businesses.map((b) => {
            if (typeof b.latitude !== "number" || typeof b.longitude !== "number") return null
            return (
              <Marker
                key={b.id}
                position={[b.latitude, b.longitude]}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <h3 className="font-semibold text-foreground">{b.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {b.category} &bull; {b.city}, {b.region}
                    </p>
                    {b.website_status === "no_website" && (
                      <p className="text-xs text-red-600 font-medium mt-1">
                        No website listed — opportunity
                      </p>
                    )}
                    {b.opportunity_score != null && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Opportunity score: {b.opportunity_score}/100
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      </div>
    </div>
  )
}
