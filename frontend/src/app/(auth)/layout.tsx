import Link from "next/link"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link href="/" className="flex items-center justify-center gap-2.5">
          <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground text-base font-bold shadow-sm">
            SS
          </div>
          <span className="text-xl font-bold tracking-tight text-foreground">
            SiteScout
          </span>
        </Link>
        {children}
      </div>
    </div>
  )
}
