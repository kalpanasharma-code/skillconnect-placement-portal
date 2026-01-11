"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Briefcase, Plus, Search, ChevronRight, FileCheck, Clock, ArrowUpRight, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { useJobs, useRecruiterStats } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"

export default function RecruiterDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [ready, setReady] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)

  const { jobs, isLoading: jobsLoading } = useJobs("recruiter")
  // mutateStats will only work if we update api-client first, but I will fix component logic first
  const { stats: dashboardStats, isLoading: statsLoading, mutate: mutateStats } = useRecruiterStats()

  const handleQuickAction = async (e: React.MouseEvent, appId: string, action: "accept" | "reject" | "place") => {
    e.stopPropagation() // Prevent card click
    setProcessing(appId)
    try {
      const status = action === "accept" ? "shortlisted" : action === "place" ? "placed" : "rejected"
      await import("@/lib/api-client").then(mod => mod.updateApplicationStatus(appId, status))
      toast({
        title: action === "accept" ? "Application Shortlisted" : action === "place" ? "Student Placed" : "Application Rejected",
        description: `Candidate has been ${status}.`
      })
      mutateStats()
    } catch (error) {
      toast({ title: "Error", description: "Failed to update application", variant: "destructive" })
    } finally {
      setProcessing(null)
    }
  }

  // ✅ AUTH FIX (same as student)
  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (!storedUser) {
      router.replace("/login")
      return
    }

    const parsedUser = JSON.parse(storedUser)

    if (parsedUser.role !== "recruiter") {
      router.replace("/login")
      return
    }

    setUser(parsedUser)
    setReady(true)
  }, [router])

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    )
  }

  const stats = [
    { label: "Active Postings", value: dashboardStats?.activePostings?.toString() || "0", icon: Briefcase, color: "text-primary" },
    { label: "Total Applicants", value: dashboardStats?.totalApplicants?.toString() || "0", icon: Users, color: "text-blue-500" },
    { label: "Interviews Today", value: dashboardStats?.interviewsToday?.toString() || "0", icon: FileCheck, color: "text-emerald-500" },
    { label: "Pending Reviews", value: dashboardStats?.pendingReviews?.toString() || "0", icon: Clock, color: "text-amber-500" },
  ]
  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar role="recruiter" />

      <main className="container mx-auto px-4 pt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Recruiter Dashboard</h1>
            <p className="text-muted-foreground">Manage your job postings and review candidate applications.</p>
          </div>
          <div className="flex gap-2">
            <Link href="/recruiter/post">
              <Button className="bg-primary text-primary-foreground font-bold gap-2">
                <Plus className="h-4 w-4" />
                Post New Job
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat) => (
            <Card
              key={stat.label}
              className={`border-white/10 bg-card/50 ${stat.label === "Active Postings" ? "cursor-pointer hover:bg-card/70 transition-colors" : ""}`}
              onClick={() => stat.label === "Active Postings" && router.push('/recruiter/jobs')}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-2">
                  <div className={`p-2 bg-white/5 rounded-lg ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                </div>
                <p className="text-2xl font-bold">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Jobs List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-primary" />
                Active Job Postings
              </h2>
              <Link href="/recruiter/jobs">
                <Button variant="link" className="text-primary text-xs h-auto p-0">
                  View all postings
                </Button>
              </Link>
            </div>

            <div className="space-y-4">
              {jobsLoading ? (
                Array(3)
                  .fill(0)
                  .map((_, i) => (
                    <Card key={i} className="border-white/10 bg-card/30">
                      <CardContent className="p-5 flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded-xl" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-1/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </CardContent>
                    </Card>
                  ))
              ) : jobs?.length > 0 ? (
                jobs.map((job: any) => (
                  <Card
                    key={job._id}
                    onClick={() => router.push(`/recruiter/jobs/${job._id}?from=dashboard`)}
                    className="border-white/10 bg-card/30 hover:bg-card/50 transition-colors cursor-pointer group"
                  >
                    <CardContent className="p-5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                          <Briefcase className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-bold group-hover:text-primary transition-colors">{job.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {job.company} • {job.location || "Remote"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs font-bold text-white/90">{job.applicantsCount || 0} Applicants</p>
                          <p className="text-[10px] text-emerald-500">{job.status === "open" ? "Accepting" : "Closed"}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="border-dashed border-white/10 bg-transparent py-10">
                  <CardContent className="flex flex-col items-center justify-center text-center">
                    <div className="p-4 bg-white/5 rounded-full mb-4">
                      <Search className="h-8 w-8 text-muted-foreground opacity-20" />
                    </div>
                    <p className="text-muted-foreground mb-4">No active job postings found.</p>
                    <Link href="/recruiter/post">
                      <Button variant="outline" size="sm" className="border-white/10 bg-transparent">
                        Post your first job
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar: Recent Applicants */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Recent Applicants
            </h2>
            <Card className="border-white/10 bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
                <CardDescription className="text-[10px]">Review candidates from the last 24 hours</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-white/5">
                  {statsLoading ? (
                    Array(3).fill(0).map((_, i) => (
                      <div key={i} className="p-4"><Skeleton className="h-8 w-full" /></div>
                    ))
                  ) : dashboardStats?.recentApplications?.length > 0 ? (
                    dashboardStats.recentApplications.map((app: any) => (
                      <div key={app._id} className="p-4 hover:bg-white/5 transition-colors flex items-center justify-between cursor-pointer group" onClick={() => router.push(`/recruiter/jobs/${app.jobId?._id}?from=dashboard`)}>
                        <div>
                          <p className="font-bold text-sm">{app.studentId?.userId?.name || "Unknown"}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {app.jobId?.title} • {app.studentId?.department || "N/A"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {(app.status === 'applied' || app.status === 'shortlisted') ? (
                            <>
                              <Button
                                size="icon"
                                variant="ghost"
                                className={`h-6 w-6 ${app.status === 'shortlisted' ? 'text-primary hover:bg-primary/10' : 'text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10'}`}
                                onClick={(e) => handleQuickAction(e, app._id, app.status === 'applied' ? "accept" : "place")}
                                disabled={!!processing}
                                title={app.status === 'applied' ? "Shortlist" : "Mark as Placed"}
                              >
                                {processing === app._id ? <Loader2 className="h-3 w-3 animate-spin" /> : app.status === 'shortlisted' ? <CheckCircle2 className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                              </Button>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="h-6 w-6 text-destructive hover:text-destructive/80 hover:bg-destructive/10"
                                onClick={(e) => handleQuickAction(e, app._id, "reject")}
                                disabled={!!processing}
                                title="Reject"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <Badge variant="outline" className={`text-[10px] ${app.status === 'placed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' :
                              app.status === 'rejected' ? 'bg-red-500/10 text-red-500 border-red-500/20' :
                                'bg-primary/10 text-primary border-primary/20'
                              }`}>
                              {app.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-xs text-muted-foreground">No recent applicants.</div>
                  )}
                </div>
                <div className="p-3 border-t border-white/5">
                  <Button
                    variant="ghost"
                    className="w-full text-xs h-8 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                    onClick={() => router.push('/recruiter/applicants')}
                  >
                    View All Applicants
                    <ArrowUpRight className="ml-2 h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
