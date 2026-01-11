"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Briefcase,
  CheckCircle2,
  Clock,
  ChevronRight,
  FileText,
  Building2,
  Calendar,
  AlertCircle,
  FileQuestion,
  GraduationCap,
  Megaphone
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { useApplications, useJobs } from "@/lib/api-client"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useStudentProfile, updateStudentProfile } from "@/lib/api-client"
import { useToast } from "@/hooks/use-toast"
import { Link2, ExternalLink, User } from "lucide-react"
import { EditProfileDialog } from "@/components/student/EditProfileDialog"
import { AnnouncementsList } from "@/components/AnnouncementsList"

export default function StudentDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [user, setUser] = useState<any>(null)
  const [ready, setReady] = useState(false)
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [resumeLink, setResumeLink] = useState("")
  const [updating, setUpdating] = useState(false)


  // Hook must be called before useEffect dependencies
  const { profile, mutate } = useStudentProfile()

  // Pre-fill resume link when profile loads
  useEffect(() => {
    if (profile?.resume) {
      setResumeLink(profile.resume)
    }
  }, [profile])

  // AUTH FIX (hydration safe)
  useEffect(() => {
    const storedUser = localStorage.getItem("user")

    if (!storedUser) {
      router.replace("/login")
      return
    }

    const parsedUser = JSON.parse(storedUser)

    if (parsedUser.role !== "student") {
      router.replace("/login")
      return
    }

    setUser(parsedUser)
    setReady(true)
  }, [router])

  const { applications, isLoading: appsLoading, isError } = useApplications(user?.id)
  const { jobs, isLoading: jobsLoading } = useJobs()

  if (isError) {
    console.error("Dashboard Error:", isError)
  }

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
    )
  }

  const stats = [
    { label: "Applied Jobs", value: applications?.length?.toString() || "0", icon: Briefcase, color: "text-primary" },
    { label: "Shortlisted", value: applications?.filter((app: any) => app.status === "shortlisted")?.length?.toString() || "0", icon: CheckCircle2, color: "text-emerald-500" },
    { label: "Pending", value: applications?.filter((app: any) => app.status === "applied")?.length?.toString() || "0", icon: Clock, color: "text-amber-500" },
  ]

  const upcomingDrives = jobs
    ?.filter((job: any) => {
      const isFuture = new Date(job.deadline) > new Date()
      const isRecent = new Date(job.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
      return isFuture || isRecent
    })
    ?.sort((a: any, b: any) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    ?.slice(0, 10) || []

  const formatSalary = (salary: any) => {
    if (!salary) return "Not specified"
    if (typeof salary === "string") return salary
    if (salary.min && salary.max) {
      return `₹${(salary.min / 100000).toFixed(1)}L - ₹${(salary.max / 100000).toFixed(1)}L`
    }
    return "Not specified"
  }

  const isProfileComplete = profile?.phone && profile?.skills?.length > 0 && profile?.resume && profile?.cgpa


  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar role="student" />

      <main className="container mx-auto px-4 pt-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {user.name}</h1>
            <p className="text-muted-foreground">Here is your placement activity overview for October 2025.</p>
            {profile?.resume && (
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm text-primary hover:underline mt-2"
              >
                <ExternalLink className="h-3 w-3" />
                View Current Resume
              </a>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-white/10 bg-transparent"
              onClick={() => setIsResumeOpen(true)}
            >
              Update Resume
            </Button>
            <Button
              className="bg-primary text-primary-foreground font-bold"
              onClick={() => router.push("/student/jobs")}
            >
              Browse Jobs
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          {stats.map((stat) => (
            <Card key={stat.label} className="border-white/10 bg-card/50">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <div className={`p-3 bg-white/5 rounded-2xl ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content: Recent Activity */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Recent Applications
            </h2>
            <div className="space-y-4">
              {isError ? (
                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>Failed to load your applications. Please try again later.</AlertDescription>
                </Alert>
              ) : appsLoading ? (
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
              ) : applications?.length > 0 ? (
                applications.map((app: any) => (
                  <Card
                    key={app._id}
                    onClick={() => router.push(`/student/jobs/${app.jobId?._id}?from=dashboard`)}
                    className="border-white/10 bg-card/30 hover:bg-card/50 transition-colors cursor-pointer group"
                  >
                    <CardContent className="p-5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                          <Building2 className="h-6 w-6 text-muted-foreground" />
                        </div>
                        <div>
                          <h3 className="font-bold group-hover:text-primary transition-colors">
                            {app.jobId?.title || "Unknown Role"}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {app.jobId?.company || "Unknown Company"} • Applied {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                          {app.status === "shortlisted" && app.interviewDate && (
                            <p className="text-xs text-primary mt-1 flex items-center gap-1 font-medium">
                              <Calendar className="h-3 w-3" /> Interview: {new Date(app.interviewDate).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge
                          variant="outline"
                          className={`capitalize px-3 ${app.status === "shortlisted"
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                            }`}
                        >
                          {app.status}
                        </Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="border-dashed border-white/10 bg-transparent py-12">
                  <CardContent className="flex flex-col items-center justify-center text-center">
                    <FileQuestion className="h-10 w-10 text-muted-foreground opacity-20 mb-4" />
                    <p className="text-muted-foreground">You haven't applied to any jobs yet.</p>
                    <Button variant="link" className="text-primary mt-2">
                      Explore opportunities
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar: Upcoming Drives */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Upcoming Drives
            </h2>
            <Card className="border-white/10 bg-card/50">
              <CardContent className="p-0">
                <div className="divide-y divide-white/5">
                  {jobsLoading ? (
                    Array(3).fill(0).map((_, i) => (
                      <div key={i} className="p-4">
                        <Skeleton className="h-4 w-24 mb-2" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    ))
                  ) : upcomingDrives.length > 0 ? (
                    upcomingDrives.map((drive: any) => (
                      <div key={drive._id} className="p-4 hover:bg-white/5 transition-colors cursor-pointer" onClick={() => router.push(`/student/jobs/${drive._id}?from=dashboard`)}>
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-bold text-sm">{drive.company}</span>
                          <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                            {new Date(drive.deadline).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-2">
                          {drive.title} • {formatSalary(drive.salary)}
                        </p>
                        <Progress value={Math.floor(Math.random() * 30) + 60} className="h-1" />
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      No upcoming drives found.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <h2 className="text-xl font-bold flex items-center gap-2 mt-8">
              <Megaphone className="h-5 w-5 text-primary" />
              Latest Announcements
            </h2>
            <AnnouncementsList />

          </div>
        </div>
      </main>

      {/* Update Resume Dialog (Quick Action) */}
      <Dialog open={isResumeOpen} onOpenChange={setIsResumeOpen}>
        <DialogContent className="bg-card border-white/10">
          <DialogHeader>
            <DialogTitle>Update Resume</DialogTitle>
            <DialogDescription>
              Provide a link to your resume (Google Drive, LinkedIn, Portfolio, etc.)
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="resume-quick">Resume Link</Label>
              <div className="relative">
                <Link2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="resume-quick"
                  placeholder="https://drive.google.com/..."
                  className="pl-9 bg-white/5 border-white/10"
                  value={resumeLink}
                  onChange={(e) => setResumeLink(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsResumeOpen(false)} disabled={updating}>Cancel</Button>
            <Button
              onClick={async () => {
                if (!resumeLink) return;
                setUpdating(true)
                try {
                  await updateStudentProfile({ resume: resumeLink })
                  toast({ title: "Success", description: "Resume updated successfully" })
                  mutate()
                  setIsResumeOpen(false)
                } catch (error) {
                  toast({ title: "Error", description: "Failed to update resume", variant: "destructive" })
                } finally {
                  setUpdating(false)
                }
              }}
              disabled={updating}
            >
              {updating ? "Updating..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <EditProfileDialog
        open={isProfileOpen}
        onOpenChange={setIsProfileOpen}
        initialData={profile || {}}
        onSuccess={() => mutate()}
      />
    </div>
  )
}
