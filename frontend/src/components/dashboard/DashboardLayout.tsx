"use client"

import { useState } from "react"
import { Sidebar } from "@/components/navigation/Sidebar"
import { TopNav } from "@/components/navigation/TopNav"

interface DashboardLayoutProps {
  children: React.ReactNode
  user?: { name?: string | null; email?: string | null } | null
  onLogout?: () => void
}

export function DashboardLayout({
  children,
  user,
  onLogout,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex h-screen bg-muted/40 overflow-visible">
      <Sidebar
        user={user}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-visible">
        <TopNav
          user={user}
          onMenuToggle={() => setMobileOpen(true)}
          onLogout={onLogout}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  )
}
