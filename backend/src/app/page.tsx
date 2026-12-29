import { connection } from "next/server"
import { getIntegrationHealth } from "@/modules/integrations/health"

export default async function BackendHome() {
  await connection()
  const health = getIntegrationHealth()

  const statusLabel =
    health.status.charAt(0).toUpperCase() + health.status.slice(1)
  const statusDotClass =
    health.status === "healthy" ? "bg-green-500" : "bg-amber-500"

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6 font-sans text-slate-900">
      <div className="max-w-lg w-full rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-900 text-white font-bold flex items-center justify-center text-sm">
            SS
          </div>
          <div>
            <h1 className="text-lg font-semibold">SiteScout REST API</h1>
            <p className="text-xs text-slate-500">Version v1 &bull; Independent Next.js Backend</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          This service exposes the SiteScout REST API under <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/api/v1</code>.
          Connect the SiteScout frontend application via <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">NEXT_PUBLIC_API_URL</code>.
        </p>
        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-2 h-2 rounded-full ${statusDotClass}`} />
            <span className="font-mono">Health: {statusLabel}</span>
            <span className="text-slate-400">&bull; {new Date(health.timestamp).toLocaleString()}</span>
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 text-slate-600">
              <span className={`w-1.5 h-1.5 rounded-full ${health.services.supabase ? "bg-green-500" : "bg-red-500"}`} />
              <span>Supabase</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <span className={`w-1.5 h-1.5 rounded-full ${health.services.google_places ? "bg-green-500" : "bg-red-500"}`} />
              <span>Google Places</span>
            </div>
          </div>
          <div className="mt-1 text-[10px] text-slate-400 font-mono">GET /api/v1/integrations/health</div>
        </div>
      </div>
    </main>
  )
}
