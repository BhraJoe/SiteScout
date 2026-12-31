"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  MapPin,
  Users,
  GlobeLock,
  PhoneCall,
  Sparkles,
  CheckCircle2,
  Settings,
  LogOut,
  X,
  Shield,
  Mail,
  Map,
  FileText,
  Clock,
  Users as UsersIcon,
} from "lucide-react"
import { cn } from "@/components/ui/utils"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Find Businesses", href: "/find-businesses", icon: MapPin },
  { name: "Discovery Map", href: "/map", icon: Map },
  { name: "All Leads", href: "/leads", icon: Users },
  { name: "No Website", href: "/no-website", icon: GlobeLock },
  { name: "Contacted", href: "/contacted", icon: PhoneCall },
  { name: "Interested", href: "/interested", icon: Sparkles },
  { name: "Converted", href: "/converted", icon: CheckCircle2 },
  { name: "Website Audits", href: "/website-audits", icon: Shield },
  { name: "Outreach Emails", href: "/outreach", icon: Mail },
  { name: "SMS Messages", href: "/sms", icon: PhoneCall },
  { name: "Scheduled Jobs", href: "/scheduled-jobs", icon: Clock },
  { name: "Proposals", href: "/proposals", icon: FileText },
  { name: "Teams", href: "/teams", icon: UsersIcon },
  { name: "Settings", href: "/settings", icon: Settings },
]

interface SidebarProps {
  user?: { name?: string | null; email?: string | null } | null
  onLogout?: () => void
  mobileOpen?: boolean
  onCloseMobile?: () => void
}

function SidebarContent({
  user,
  onLogout,
  onNavigate,
  onCloseMobile,
}: SidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col bg-background border-r border-border">
      <div className="flex items-center justify-between h-16 px-5 shrink-0 border-b border-border">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5"
        >
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shadow-sm">
            SS
          </div>
          <span className="font-bold text-lg tracking-tight text-foreground">
            SiteScout
          </span>
        </Link>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-muted-foreground hover:bg-secondary"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`))
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        {user && (
          <div className="flex items-center gap-3 px-1">
            <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold shrink-0">
              {(user.name?.charAt(0) || user.email?.charAt(0) || "U").toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {user.name || "SiteScout User"}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {user.email}
              </p>
            </div>
          </div>
        )}
        <Button
          variant="outline"
          onClick={onLogout}
          className="w-full justify-center text-sm"
          size="medium"
        >
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </div>
    </div>
  )
}

export function Sidebar({
  user,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0">
        <SidebarContent user={user} onLogout={onLogout} />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden flex"
          onClick={onCloseMobile}
        >
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" />
          <aside
            className="relative z-50 w-72 max-w-[85vw] h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent
              user={user}
              onLogout={onLogout}
              onNavigate={onCloseMobile}
              onCloseMobile={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  )
}
