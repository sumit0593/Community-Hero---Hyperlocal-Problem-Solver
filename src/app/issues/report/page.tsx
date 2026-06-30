import { auth } from "@/auth"
import { redirect } from "next/navigation"
import ReportForm from "@/components/issue/report-form"
import { Shield, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function ReportIssuePage() {
  const session = await auth()

  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-12">
      {/* Navbar */}
      <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
              Community Hero
            </span>
          </div>
          <div>
            <Link href="/dashboard">
              <Button variant="ghost" className="text-neutral-400 hover:text-white hover:bg-neutral-900 text-xs">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Form Area */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link href="/dashboard" className="text-xs text-neutral-500 hover:text-neutral-300 flex items-center gap-1">
            <ArrowLeft className="h-3 w-3" />
            Dashboard
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight mt-2">Submit New Report</h1>
        </div>
        
        <ReportForm />
      </main>
    </div>
  )
}
