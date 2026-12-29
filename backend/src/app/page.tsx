export default function BackendHome() {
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
          Health endpoint: <code className="font-mono">/api/v1/integrations/health</code>
        </div>
      </div>
    </main>
  )
}
