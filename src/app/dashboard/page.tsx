import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { logOut } from "@/app/actions/auth-actions"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield, MapPin, Award, LogOut, CheckCircle, Clock, AlertTriangle } from "lucide-react"
import MapComponent from "@/components/map/map-wrapper"
import AnalyticsCharts from "@/components/dashboard/analytics-charts"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/auth/signin")
  }

  const { name, email, role } = session.user

  // Predefined metrics depending on Role to make dashboard feel realistic
  const stats = {
    CITIZEN: [
      { label: "My Reports", value: "4", icon: MapPin, color: "text-blue-500" },
      { label: "Points Earned", value: "120 pts", icon: Award, color: "text-amber-500" },
      { label: "Resolved Issues", value: "3", icon: CheckCircle, color: "text-emerald-500" },
    ],
    MODERATOR: [
      { label: "Pending Verifications", value: "14", icon: Clock, color: "text-amber-500" },
      { label: "Spam Flags Cleaned", value: "28", icon: Shield, color: "text-emerald-500" },
      { label: "Reputation Points", value: "450 pts", icon: Award, color: "text-purple-500" },
    ],
    AUTHORITY: [
      { label: "Unassigned Reports", value: "18", icon: AlertTriangle, color: "text-red-500" },
      { label: "Active Jobs", value: "7 in progress", icon: Clock, color: "text-blue-500" },
      { label: "Completed Resolves", value: "142", icon: CheckCircle, color: "text-emerald-500" },
    ],
    ADMIN: [
      { label: "Total Users", value: "1,248", icon: Shield, color: "text-blue-500" },
      { label: "GCP Storage Size", value: "42.8 GB", icon: MapPin, color: "text-purple-500" },
      { label: "Gemini API Queries", value: "8,491", icon: Award, color: "text-amber-500" },
    ],
  }[role || "CITIZEN"]

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      {/* Navbar */}
      <header className="border-b border-neutral-900 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-white to-neutral-400 bg-clip-text text-transparent">
              Community Hero
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-xs font-semibold text-neutral-400 bg-neutral-900 px-3 py-1.5 rounded-full border border-neutral-800">
              Role: <span className="text-white">{role}</span>
            </span>
            <form action={logOut}>
              <Button type="submit" variant="ghost" className="text-neutral-400 hover:text-white hover:bg-neutral-900 text-xs">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Hero Panel */}
        <section className="relative overflow-hidden rounded-3xl border border-neutral-900 bg-radial from-neutral-900 via-neutral-950 to-black p-6 sm:p-8">
          <div className="absolute top-[-20%] right-[-10%] h-[300px] w-[300px] rounded-full bg-primary/10 blur-[80px] pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-neutral-300 bg-clip-text text-transparent">
                Welcome back, {name || email?.split("@")[0]}!
              </h2>
              <p className="text-sm text-neutral-400 mt-2 max-w-xl">
                Here is an overview of active community reports and your contributions for today. Make sure to check verified markers before dispatching teams.
              </p>
            </div>
            <div className="flex space-x-3">
              <Link href="/issues/report">
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs py-5 px-6 cursor-pointer">
                  <MapPin className="mr-2 h-4 w-4" />
                  Report New Issue
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          {stats.map((stat, idx) => {
            const Icon = stat.icon
            return (
              <Card key={idx} className="border-neutral-900 bg-neutral-900/40 backdrop-blur-md text-white">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <span className="text-xs font-semibold text-neutral-400">{stat.label}</span>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                </CardContent>
              </Card>
            )
          })}
        </section>

        {/* Live Map Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">Hyperlocal Incident Map</h3>
              <p className="text-xs text-neutral-500">Pulsing pins indicate high-severity hazards in real-time.</p>
            </div>
          </div>
          <MapComponent center={[37.7749, -122.4194]} zoom={13} />
        </section>

        {/* Analytics & Charts Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold">Community Health Analytics</h3>
              <p className="text-xs text-neutral-500">Live aggregate metrics tracking categories and resolution statistics.</p>
            </div>
          </div>
          <AnalyticsCharts />
        </section>

        {/* Role Specific Actions / Features */}
        <section className="grid gap-6 grid-cols-1 md:grid-cols-2">
          <Card className="border-neutral-900 bg-neutral-900/20 text-white">
            <CardHeader>
              <CardTitle className="text-lg">Recent Community Incidents</CardTitle>
              <CardDescription className="text-neutral-500">Latest reports needing verification in your zone</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: "Large Pothole near Main St", cat: "Roads", time: "10 mins ago", status: "OPEN" },
                { title: "Illegal Waste Dump at Elm Rd", cat: "Sanitation", time: "1 hour ago", status: "VERIFIED" },
                { title: "Flickering Streetlights on 4th Ave", cat: "Utilities", time: "3 hours ago", status: "IN_PROGRESS" },
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-neutral-900 pb-3 last:border-0 last:pb-0">
                  <div>
                    <h4 className="text-sm font-semibold">{item.title}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-[10px] text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">{item.cat}</span>
                      <span className="text-[10px] text-neutral-500">{item.time}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    item.status === "VERIFIED" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                    item.status === "IN_PROGRESS" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" :
                    "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-neutral-900 bg-neutral-900/20 text-white">
            <CardHeader>
              <CardTitle className="text-lg">Active Challenges</CardTitle>
              <CardDescription className="text-neutral-500">Participate to earn badges and clean up the town</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { title: "Civic Verifier", progress: "80%", desc: "Verify 5 nearby reports to earn the Sentinel Badge." },
                { title: "Green Streets", progress: "40%", desc: "Report 3 illegal dumpings in green parks." },
              ].map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{item.title}</span>
                    <span className="text-primary">{item.progress}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400">{item.desc}</p>
                  <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full" style={{ width: item.progress }} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
