"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet"
import L from "leaflet"
import { Shield, AlertTriangle, Filter, CheckCircle2, Navigation, MessageSquare, ThumbsUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Issue Data Contract
interface IIssue {
  id: string
  title: string
  description: string | null
  category: "ROADS" | "SANITATION" | "SAFETY" | "UTILITIES" | "PARKS"
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  status: "OPEN" | "VERIFIED" | "IN_PROGRESS" | "RESOLVED" | "REJECTED"
  mediaUrl: string | null
  latitude: number
  longitude: number
  createdAt: string
}

// 1. Helper to return Tailwind color classes based on Category
const getCategoryColor = (category: string) => {
  return {
    ROADS: "bg-blue-500 text-blue-500 border-blue-500",
    SANITATION: "bg-emerald-500 text-emerald-500 border-emerald-500",
    SAFETY: "bg-rose-500 text-rose-500 border-rose-500",
    UTILITIES: "bg-amber-500 text-amber-500 border-amber-500",
    PARKS: "bg-green-500 text-green-500 border-green-500",
  }[category] || "bg-neutral-500 text-neutral-500 border-neutral-500"
}

// 2. Custom Leaflet DivIcon creator to render dynamic animated pins
const createCustomIcon = (category: string, severity: string) => {
  const colorMap = {
    ROADS: "#3b82f6",       // Blue
    SANITATION: "#10b981",  // Emerald
    SAFETY: "#f43f5e",      // Rose
    UTILITIES: "#f59e0b",   // Amber
    PARKS: "#22c55e",       // Green
  }
  const color = colorMap[category as keyof typeof colorMap] || "#737373"
  const isUrgent = severity === "HIGH" || severity === "CRITICAL"

  const html = `
    <div class="relative flex items-center justify-center w-8 h-8">
      ${isUrgent ? `<div class="absolute w-8 h-8 rounded-full bg-[${color}] opacity-30 animate-ping"></div>` : ""}
      <div class="w-5 h-5 rounded-full border-2 border-white bg-[${color}] shadow-lg flex items-center justify-center">
        <div class="w-1.5 h-1.5 rounded-full bg-white"></div>
      </div>
    </div>
  `

  return L.divIcon({
    html,
    className: "custom-marker-icon",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}

// 3. Child component to listen to viewport movements and fetch bounds
interface IMapEventsProps {
  onBoundsChange: (bounds: L.LatLngBounds) => void
}
function MapEventsHandler({ onBoundsChange }: IMapEventsProps) {
  const map = useMapEvents({
    moveend() {
      onBoundsChange(map.getBounds())
    },
    zoomend() {
      onBoundsChange(map.getBounds())
    },
  })

  // Set initial bounds
  useEffect(() => {
    onBoundsChange(map.getBounds())
  }, [])

  return null
}

// 4. Center mapping component
interface IMapProps {
  center: [number, number]
  zoom?: number
}
export default function MapComponent({ center, zoom = 13 }: IMapProps) {
  const [issues, setIssues] = useState<IIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL")
  const [activeIssue, setActiveIssue] = useState<IIssue | null>(null)
  const [viewportBounds, setViewportBounds] = useState<L.LatLngBounds | null>(null)

  // Fetch issues within current map bounds
  const fetchIssues = async (bounds: L.LatLngBounds) => {
    setLoading(true)
    try {
      const sw = bounds.getSouthWest()
      const ne = bounds.getNorthEast()

      const res = await fetch(
        `/api/issues?swLat=${sw.lat}&swLng=${sw.lng}&neLat=${ne.lat}&neLng=${ne.lng}`
      )
      if (res.ok) {
        const data = await res.json()
        setIssues(data)
      }
    } catch (error) {
      console.error("Failed to fetch map issues:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (viewportBounds) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchIssues(viewportBounds)
    }
  }, [viewportBounds])

  // Filter local state based on selection
  const filteredIssues = selectedCategory === "ALL"
    ? issues
    : issues.filter((issue) => issue.category === selectedCategory)

  // Handle manual upvoting from the map drawer
  const handleUpvote = async (issueId: string) => {
    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voteType: "UPVOTE" }),
      })
      if (res.ok) {
        console.log("Upvote recorded successfully")
        // Refresh bounds
        if (viewportBounds) fetchIssues(viewportBounds)
      }
    } catch (error) {
      console.error("Failed to upvote:", error)
    }
  }

  return (
    <div className="relative flex flex-col md:flex-row h-[600px] w-full border border-neutral-900 rounded-3xl overflow-hidden bg-neutral-950">
      
      {/* Sidebar Controls */}
      <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-neutral-900 p-4 space-y-4 flex flex-col justify-between bg-neutral-950 z-10">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              Filter Issues
            </h3>
            {loading && <LoaderSpinner />}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "All Issues", value: "ALL" },
              { label: "Roads", value: "ROADS" },
              { label: "Sanitation", value: "SANITATION" },
              { label: "Safety", value: "SAFETY" },
              { label: "Utilities", value: "UTILITIES" },
              { label: "Parks", value: "PARKS" },
            ].map((cat) => (
              <Button
                key={cat.value}
                variant={selectedCategory === cat.value ? "default" : "outline"}
                className={`text-xs justify-start border-neutral-800 hover:text-white ${
                  selectedCategory === cat.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-neutral-900 text-neutral-400 hover:bg-neutral-800"
                }`}
                onClick={() => setSelectedCategory(cat.value)}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Selected Issue Preview Panel */}
        {activeIssue ? (
          <Card className="border-neutral-900 bg-neutral-900/40 text-white backdrop-blur-md">
            <CardHeader className="p-3">
              <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded w-max ${
                getCategoryColor(activeIssue.category).split(" ")[1] + " bg-neutral-900"
              }`}>
                {activeIssue.category}
              </span>
              <CardTitle className="text-sm font-bold mt-1 line-clamp-1">{activeIssue.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0 space-y-3">
              {activeIssue.mediaUrl && (
                <div className="w-full h-24 overflow-hidden rounded-lg">
                  <img src={activeIssue.mediaUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
              <p className="text-xs text-neutral-400 line-clamp-2">{activeIssue.description || "No description provided."}</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleUpvote(activeIssue.id)}
                  className="flex-1 bg-primary text-primary-foreground text-xs py-3 h-8"
                >
                  <ThumbsUp className="mr-1 h-3.5 w-3.5" />
                  Upvote
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="text-center p-6 border border-dashed border-neutral-900 rounded-2xl bg-neutral-900/10">
            <p className="text-xs text-neutral-500">Click a marker pin on the map to display details.</p>
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="flex-1 h-full w-full relative z-0">
        <MapContainer
          center={center}
          zoom={zoom}
          scrollWheelZoom={true}
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          <MapEventsHandler onBoundsChange={setViewportBounds} />

          {filteredIssues.map((issue) => (
            <Marker
              key={issue.id}
              position={[issue.latitude, issue.longitude]}
              icon={createCustomIcon(issue.category, issue.severity)}
              eventHandlers={{
                click: () => setActiveIssue(issue),
              }}
            >
              <Popup className="custom-leaflet-popup">
                <div className="text-neutral-950 p-1 max-w-[200px]">
                  <h4 className="font-bold text-xs">{issue.title}</h4>
                  <div className="flex items-center gap-1.5 mt-1 text-[10px] text-neutral-500">
                    <span className="font-semibold">{issue.category}</span>
                    <span>•</span>
                    <span className={`font-bold ${
                      issue.severity === "CRITICAL" ? "text-red-500" :
                      issue.severity === "HIGH" ? "text-amber-500" : "text-neutral-500"
                    }`}>{issue.severity}</span>
                  </div>
                  <p className="text-[10px] text-neutral-600 mt-2 line-clamp-2">{issue.description || "No description provided."}</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

function LoaderSpinner() {
  return (
    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  )
}
