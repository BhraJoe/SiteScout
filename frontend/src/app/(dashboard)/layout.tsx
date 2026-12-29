"use client"

import { DashboardLayout } from "@/components/dashboard/DashboardLayout"
import { useAuth } from "@/hooks/useAuth"

export default function DashboardRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const { profile, email, loading, logout } = useAuth({
    redirectIfUnauthenticated: true,
  })

  const userDisplay = {
    name: profile?.full_name || null,
    email: profile?.email || email || null,
  }

  if (loading) {
    return (
      <DashboardLayout user={null} onLogout={logout}>
        <div className="space-y-4 py-8">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-slate-200" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout user={userDisplay} onLogout={logout}>
      {children}
    </DashboardLayout>
  )
}
