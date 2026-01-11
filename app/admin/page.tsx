"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, Building2, Briefcase, TrendingUp, Download, Filter, AlertCircle } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import {
  useAdminUsers,
  useAdminDashboardStats,
  usePlacementTrends,
  useSystemLogs
} from "@/lib/api-client"
import dynamic from "next/dynamic"
import { format } from "date-fns"
import { AnnouncementsList } from "@/components/AnnouncementsList"
import { CreateAnnouncementDialog } from "@/components/admin/CreateAnnouncementDialog"
import { Megaphone } from "lucide-react"

// Dynamically import the chart components to avoid SSR issues with Recharts
const PlacementTrendChart = dynamic(() => import("@/components/admin/PlacementTrendChart").then(m => m.PlacementTrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />
})
const SkillsPieChart = dynamic(() => import("@/components/admin/SkillsPieChart").then(m => m.SkillsPieChart), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full" />
})

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#06b6d4", "#14b8a6"]

export default function AdminDashboard() {
  const router = useRouter()
  const [authReady, setAuthReady] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const { stats, isLoading: statsLoading } = useAdminDashboardStats(authReady)
  const { trends, isLoading: trendsLoading } = usePlacementTrends(authReady)
  const { users, isLoading: usersLoading } = useAdminUsers(authReady)
  const { logs, isLoading: logsLoading } = useSystemLogs(authReady)

  const isChartsReady = authReady && !trendsLoading && !!trends

  // Filters State
  const [timeRange, setTimeRange] = useState("6")
  const [department, setDepartment] = useState("all")
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // STEP 1 & 2: AUTH CHECK
  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (!storedUser) {
      router.replace("/login")
      return
    }

    const parsedUser = JSON.parse(storedUser)

    if (parsedUser.role !== "admin") {
      router.replace("/login")
      return
    }

    setUser(parsedUser)
    setAuthReady(true)
    setLoading(false)
  }, [router])

  const handleExportCSV = () => {
    if (!trends) return

    // Prepare CSV content
    const headers = ["Category", "Metric", "Value"]
    const rows: (string | number)[][] = []

    // Placement Trends
    if (trends.placementTrends) {
      trends.placementTrends.forEach((t: any) => {
        rows.push(["Placement Trend", t.name, `${t.rate}% (Accepted: ${t.accepted}/${t.total})`])
      })
    }

    // Skill Distribution
    if (trends.skillDistribution) {
      trends.skillDistribution.forEach((s: any) => {
        rows.push(["Skill Distribution", s.name, s.value])
      })
    }

    // Helper to escape CSV fields
    const escapeCsv = (field: any) => {
      const stringField = String(field)
      if (stringField.includes(",") || stringField.includes('"') || stringField.includes("\n")) {
        return `"${stringField.replace(/"/g, '""')}"`
      }
      return stringField
    }

    const csvContent = [
      headers.map(escapeCsv).join(","),
      ...rows.map(row => row.map(escapeCsv).join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "analytics_report.csv")
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar role="admin" />

      <main className="container mx-auto px-4 pt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              System Analytics
            </h1>
            <p className="text-muted-foreground">
              Comprehensive overview of the placement season 2024-25.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={handleExportCSV} disabled={!trends || trendsLoading}>
              <Download className="h-4 w-4" />
              Export CSV
            </Button>

            <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <PopoverTrigger asChild>
                <Button className="gap-2">
                  <Filter className="h-4 w-4" />
                  Advanced Filters
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">Filters</h4>
                    <p className="text-sm text-muted-foreground">
                      Refine analytics by time and department.
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="timeRange">Time Range</Label>
                      <Select value={timeRange} onValueChange={setTimeRange}>
                        <SelectTrigger className="col-span-2 h-8">
                          <SelectValue placeholder="Select range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="3">Last 3 Months</SelectItem>
                          <SelectItem value="6">Last 6 Months</SelectItem>
                          <SelectItem value="12">Last 1 Year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="department">Department</Label>
                      <Select value={department} onValueChange={setDepartment}>
                        <SelectTrigger className="col-span-2 h-8">
                          <SelectValue placeholder="Select dept" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Departments</SelectItem>
                          <SelectItem value="CSE">CSE</SelectItem>
                          <SelectItem value="ECE">ECE</SelectItem>
                          <SelectItem value="ME">ME</SelectItem>
                          <SelectItem value="CE">CE</SelectItem>
                          <SelectItem value="IT">IT</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {!trends && !trendsLoading && (
          <Alert variant="destructive" className="mb-10">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Failed to load analytics data.
            </AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Placement Trend (Success Rate %)</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {!isChartsReady ? (
                <Skeleton className="h-full w-full" />
              ) : (
                <PlacementTrendChart data={trends.placementTrends} />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Skills Demand</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              {!isChartsReady ? (
                <Skeleton className="h-full w-full" />
              ) : (
                <SkillsPieChart
                  data={trends?.skillDistribution || []}
                  colors={COLORS}
                />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10">
          <div className="lg:col-span-2">
            {/* You could put more charts here or recent logs */}
            <Card>
              <CardHeader>
                <CardTitle>Recent System Logs</CardTitle>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-2 w-2 rounded-full" />
                        <div className="space-y-1 flex-1">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : logs && logs.length > 0 ? (
                  <div className="space-y-6">
                    {logs.map((log: any) => (
                      <div key={log._id} className="flex flex-col gap-1 border-l-2 border-primary/20 pl-4 py-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{log.action}</p>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {format(new Date(log.createdAt), "MMM d, h:mm a")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {log.details}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          By: <span className="font-medium text-foreground">{log.actorName}</span> ({log.role})
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No recent activity recorded.</p>
                )}
              </CardContent>
            </Card>
          </div>
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-primary" />
                Announcements
              </h2>
              <CreateAnnouncementDialog onSuccess={() => { }} />
            </div>
            <AnnouncementsList isAdmin={true} />
          </div>
        </div>
      </main>
    </div>
  )
}

