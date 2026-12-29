"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  MapPin,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { activityService } from "@/services/api"
import type { LeadActivity } from "@/types"

interface TopNavProps {
  user?: { name?: string | null; email?: string | null } | null
  onMenuToggle?: () => void
  onLogout?: () => void
}

export function TopNav({ user, onMenuToggle, onLogout }: TopNavProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [activities, setActivities] = useState<LeadActivity[]>([])
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    return () => document.removeEventListener("mousedown", handleOutside)
  }, [])

  const handleOpenNotifications = async () => {
    const next = !notificationsOpen
    setNotificationsOpen(next)
    setProfileOpen(false)
    if (next) {
      try {
        const res = await activityService.list()
        setActivities((res.activities || []).slice(0, 6))
      } catch {
        setActivities([])
      }
    }
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = searchQuery.trim()
    if (!trimmed) {
      router.push("/find-businesses")
      return
    }
    router.push(`/find-businesses?name=${encodeURIComponent(trimmed)}`)
  }

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/95 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 shrink-0 gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onMenuToggle}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <form
          onSubmit={handleSearchSubmit}
          className="hidden sm:flex items-center max-w-md w-full"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search discovered businesses..."
              className="pl-9 pr-4 h-9 w-full text-sm bg-muted"
            />
          </div>
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          href="/find-businesses"
          className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <MapPin className="h-3.5 w-3.5" />
          Discover
        </Link>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={handleOpenNotifications}
            className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors relative"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-background shadow-lg z-50 p-3">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
                <p className="text-sm font-semibold">Recent Activity</p>
                <Link
                  href="/leads"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs text-primary hover:underline"
                >
                  View leads
                </Link>
              </div>
              {activities.length === 0 ? (
                <p className="text-xs text-muted-foreground py-4 text-center">
                  No recent lead activity yet.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {activities.map((act) => (
                    <Link
                      key={act.id}
                      href={`/leads/${act.lead_id}`}
                      onClick={() => setNotificationsOpen(false)}
                      className="block rounded-lg p-2 hover:bg-secondary transition-colors"
                    >
                      <p className="text-xs font-medium text-foreground line-clamp-2">
                        {act.description}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {new Date(act.created_at).toLocaleString()}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev)
              setNotificationsOpen(false)
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-secondary transition-colors"
          >
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
              {(user?.name?.charAt(0) || user?.email?.charAt(0) || "U").toUpperCase()}
            </div>
            <div className="hidden md:flex flex-col items-start text-left max-w-[140px]">
              <p className="text-sm font-medium text-foreground truncate w-full">
                {user?.name || "Account"}
              </p>
              <p className="text-[11px] text-muted-foreground truncate w-full">
                {user?.email || ""}
              </p>
            </div>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-background shadow-lg z-50 p-1.5">
              <div className="px-3 py-2 border-b border-border mb-1">
                <p className="text-sm font-medium truncate">
                  {user?.name || "SiteScout User"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email}
                </p>
              </div>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-secondary transition-colors"
              >
                <Settings className="h-4 w-4 text-muted-foreground" />
                Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  onLogout?.()
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
