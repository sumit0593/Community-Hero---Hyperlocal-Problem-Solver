import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Shield, MapPin, Brain, Award, ArrowRight, Activity, Users } from "lucide-react"

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-neutral-950 text-white font-sans">
      {/* Background Mesh Orbs */}
      <div className="absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-primary/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[600px] w-[600px] rounded-full bg-indigo-500/5 blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-neutral-900 bg-neutral-950/60 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
              Community Hero
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/auth/signin">
              <Button variant="ghost" className="text-neutral-400 hover:text-white hover:bg-neutral-900 text-xs font-semibold">
                Sign In
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold px-4">
                Dashboard
                <ArrowRight className="ml-1.5 h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 flex flex-col items-center text-center space-y-8">
          <div className="inline-flex items-center space-x-2 rounded-full border border-neutral-800 bg-neutral-900/50 px-3 py-1.5 text-xs text-neutral-400 backdrop-blur-md">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
            <span>Open-source hyper-local platform powered by Gemini API</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-3xl leading-tight bg-gradient-to-b from-white via-neutral-100 to-neutral-500 bg-clip-text text-transparent">
            Empower Your Community, One Report at a Time
          </h1>

          <p className="text-sm sm:text-lg text-neutral-400 max-w-2xl leading-relaxed">
            Report local issues like potholes, vandalism, or outages. Our AI categorizes and detects severity instantly, plotting them on an interactive GIS map for swift resolution by city officials.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
            <Link href="/dashboard">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-6 px-8 text-sm">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button variant="outline" className="border-neutral-800 bg-neutral-950 text-white hover:bg-neutral-900 hover:text-white py-6 px-8 text-sm">
                Explore Sign In
              </Button>
            </Link>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section className="border-t border-neutral-900 bg-neutral-950/40 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center space-y-3">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Core System Capabilities</h2>
              <p className="text-sm text-neutral-400 max-w-xl mx-auto">
                Built with next-generation web technologies, designed to scale and optimize local authority response times.
              </p>
            </div>

            <div className="grid gap-6 grid-cols-1 sm:grid-cols-3">
              {[
                {
                  title: "AI Analysis & Vision",
                  desc: "Instantly analyze uploaded photos using Google Gemini to extract category, severity, and details.",
                  icon: Brain,
                  color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                },
                {
                  title: "PostGIS Spatial Engine",
                  desc: "Real-time coordinate parsing and radial double-report checks, reducing ticket duplication.",
                  icon: MapPin,
                  color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                },
                {
                  title: "Reputation & Badges",
                  desc: "Earn points for verified reports and verifications, building local community trust.",
                  icon: Award,
                  color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                },
              ].map((feature, idx) => {
                const Icon = feature.icon
                return (
                  <div key={idx} className="flex flex-col p-6 rounded-2xl border border-neutral-900 bg-neutral-900/30 backdrop-blur-md space-y-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${feature.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="text-xs text-neutral-400 leading-relaxed">{feature.desc}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-900 py-8 bg-neutral-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 Community Hero Inc. All rights reserved.</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Source Code</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
