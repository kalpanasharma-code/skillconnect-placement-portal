"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Briefcase, ArrowLeft, Loader2, MapPin, Calendar, Users, FileText, CheckCircle2, XCircle, Mail } from "lucide-react"
import Link from "next/link"
import { useJob, useJobApplications } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function JobDetailsRecruiterPage() {
    const router = useRouter()
    const params = useParams()
    const { toast } = useToast()
    const [user, setUser] = useState<any>(null)
    const [ready, setReady] = useState(false)

    const jobId = params.id as string
    const searchParams = useSearchParams()
    const fromSource = searchParams.get("from")
    const backLink = fromSource === "dashboard" ? "/recruiter" : fromSource === "applicants" ? "/recruiter/applicants" : "/recruiter/jobs"
    const backText = fromSource === "dashboard" ? "Back to Dashboard" : fromSource === "applicants" ? "Back to All Applicants" : "Back to Jobs"

    const { job, isLoading: jobLoading, mutate: mutateJob } = useJob(jobId)
    const { applications, isLoading: appsLoading, mutate: mutateApps } = useJobApplications(jobId)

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

    const [processing, setProcessing] = useState<string | null>(null)
    const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false)
    const [isShortlistDialogOpen, setIsShortlistDialogOpen] = useState(false)
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null)
    const [interviewDate, setInterviewDate] = useState("")

    const handleCloseJobClick = () => {
        setIsCloseDialogOpen(true)
    }

    const handleShortlistClick = (appId: string) => {
        setSelectedAppId(appId)
        setIsShortlistDialogOpen(true)
    }

    const confirmShortlist = async () => {
        if (!selectedAppId) return
        setProcessing(selectedAppId)
        try {
            await import("@/lib/api-client").then(mod => mod.updateApplicationStatus(selectedAppId, "shortlisted", interviewDate))
            toast({ title: "Application Shortlisted", description: "Interview has been scheduled." })
            mutateApps()
            setIsShortlistDialogOpen(false)
        } catch (error) {
            toast({ title: "Error", description: "Failed to shortlist application", variant: "destructive" })
        } finally {
            setProcessing(null)
        }
    }

    const confirmCloseJob = async () => {
        setProcessing("close")
        try {
            await import("@/lib/api-client").then(mod => mod.updateJob(jobId, { status: "closed" }))
            toast({ title: "Job Closed", description: "This job posting is now closed." })
            mutateJob()
        } catch (error) {
            toast({ title: "Error", description: "Failed to close job", variant: "destructive" })
        } finally {
            setProcessing(null)
        }
    }

    const handleApplicationAction = async (appId: string, action: "reject" | "place") => {
        setProcessing(appId)
        try {
            const status = action === "place" ? "placed" : "rejected"
            await import("@/lib/api-client").then(mod => mod.updateApplicationStatus(appId, status))
            toast({
                title: action === "place" ? "Student Placed" : "Application Rejected",
                description: `Candidate has been ${status}.`
            })
            mutateApps()
        } catch (error) {
            toast({ title: "Error", description: "Failed to update application", variant: "destructive" })
        } finally {
            setProcessing(null)
        }
    }

    if (!ready || jobLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Skeleton className="h-12 w-12 rounded-full" />
            </div>
        )
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center">
                <p className="text-muted-foreground mb-4">Job not found.</p>
                <Link href="/recruiter/jobs">
                    <Button>Back to Jobs</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background pb-12">
            <Navbar role="recruiter" />

            <main className="container mx-auto px-4 pt-8">
                <Link
                    href={backLink}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
                >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    {backText}
                </Link>

                {/* Job Header */}
                <Card className="border-white/10 bg-card/50 backdrop-blur-sm mb-8">
                    <CardContent className="p-8">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div>
                                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                                <div className="flex flex-wrap gap-4 text-muted-foreground mb-4">
                                    <span className="flex items-center gap-1.5">
                                        <Briefcase className="h-4 w-4" /> {job.company}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4" /> {job.location || "Remote"}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Calendar className="h-4 w-4" /> Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString() : "N/A"}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <Badge variant="outline" className={`capitalize ${job.status === "open" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"}`}>
                                        {job.status}
                                    </Badge>
                                    <Badge variant="outline" className="capitalize">
                                        {job.type || "Full-time"}
                                    </Badge>
                                </div>
                            </div>
                            <div className="flex flex-col gap-3 min-w-[200px]">
                                {!job.status || job.status === "open" ? (
                                    <Link href={`/recruiter/jobs/${jobId}/edit`}>
                                        <Button className="w-full font-bold">
                                            Edit Posting
                                        </Button>
                                    </Link>
                                ) : (
                                    <Button className="w-full font-bold" disabled>
                                        Edit Posting (Closed)
                                    </Button>
                                )}
                                <Button
                                    variant="outline"
                                    className="w-full border-destructive/20 hover:bg-destructive/10 text-destructive"
                                    onClick={handleCloseJobClick}
                                    disabled={processing === "close" || job.status === "closed"}
                                >
                                    {processing === "close" ? <Loader2 className="h-4 w-4 animate-spin" /> : (job.status === "closed" ? "Job Closed" : "Close Job")}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Applicants Section */}
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-3 mb-6">
                        <Users className="h-6 w-6 text-primary" />
                        Applicants
                        <Badge variant="secondary" className="ml-2 text-sm">{applications?.length || 0}</Badge>
                    </h2>

                    {appsLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <Skeleton key={i} className="h-24 w-full rounded-xl" />
                            ))}
                        </div>
                    ) : applications?.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4">
                            {applications.map((app: any) => (
                                <Card key={app._id} className="border-white/10 bg-card/30">
                                    <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                                        <div className="flex items-center gap-4 w-full md:w-auto">
                                            <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center font-bold text-lg text-primary">
                                                {app.studentId?.userId?.name?.charAt(0) || "U"}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{app.studentId?.userId?.name || "Unknown Student"}</h3>
                                                <p className="text-sm text-muted-foreground">
                                                    Match Score: <span className="text-emerald-500 font-bold">{app.matchScore || 0}%</span> • Applied {new Date(app.appliedAt).toLocaleDateString()}
                                                </p>
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    {app.studentId?.skills?.slice(0, 3).map((skill: string) => (
                                                        <Badge key={skill} variant="secondary" className="text-[10px] h-5">
                                                            {skill}
                                                        </Badge>
                                                    ))}
                                                    <Badge variant="outline" className={`capitalize ml-2 ${app.status === "placed" ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5" :
                                                        app.status === "shortlisted" ? "text-primary border-primary/20 bg-primary/5" :
                                                            app.status === "rejected" ? "text-destructive border-destructive/20 bg-destructive/5" : ""
                                                        }`}>
                                                        {app.status}
                                                    </Badge>
                                                </div>
                                                {app.status === "shortlisted" && app.interviewDate && (
                                                    <p className="text-xs text-primary mt-2 flex items-center gap-1.5 font-medium">
                                                        <Calendar className="h-3 w-3" /> Interview: {new Date(app.interviewDate).toLocaleString()}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 w-full md:w-auto">
                                            {app.studentId?.resume && (
                                                <a href={app.studentId.resume} target="_blank" rel="noopener noreferrer">
                                                    <Button variant="outline" size="sm" className="gap-2">
                                                        <FileText className="h-4 w-4" />
                                                        Resume
                                                    </Button>
                                                </a>
                                            )}

                                            <a href={`mailto:${app.studentId?.userId?.email}`}>
                                                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary">
                                                    <Mail className="h-4 w-4" />
                                                    Contact
                                                </Button>
                                            </a>

                                            {(app.status === "applied" || app.status === "shortlisted") && (
                                                <div className="flex gap-2">
                                                    <Button
                                                        size="sm"
                                                        className={app.status === "shortlisted" ? "bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 border" : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20 border"}
                                                        onClick={() => app.status === "applied" ? handleShortlistClick(app._id) : handleApplicationAction(app._id, "place")}
                                                        disabled={!!processing}
                                                    >
                                                        {processing === app._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <>
                                                            <CheckCircle2 className="h-4 w-4 mr-1" />
                                                            {app.status === "applied" ? "Shortlist" : "Mark as Placed"}
                                                        </>}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="text-destructive hover:bg-destructive/10"
                                                        onClick={() => handleApplicationAction(app._id, "reject")}
                                                        disabled={!!processing}
                                                    >
                                                        <XCircle className="h-4 w-4 mr-1" /> Reject
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <Card className="border-dashed border-white/10 bg-transparent py-16">
                            <CardContent className="flex flex-col items-center justify-center text-center">
                                <Users className="h-10 w-10 text-muted-foreground opacity-20 mb-4" />
                                <h3 className="font-bold mb-1">No Applicants Yet</h3>
                                <p className="text-muted-foreground text-sm">
                                    Candidates will appear here once they apply.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>

            <Dialog open={isCloseDialogOpen} onOpenChange={setIsCloseDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Close This Job?</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to close this job? It will no longer accept new applications. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCloseDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmCloseJob}
                            disabled={processing === "close"}
                        >
                            {processing === "close" ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Close Job
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isShortlistDialogOpen} onOpenChange={setIsShortlistDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Shortlist Candidate</DialogTitle>
                        <DialogDescription>
                            Schedule an interview for this candidate. They will be notified of the time.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="interview-date">Interview Date & Time</Label>
                            <Input
                                id="interview-date"
                                type="datetime-local"
                                value={interviewDate}
                                onChange={(e) => setInterviewDate(e.target.value)}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsShortlistDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={confirmShortlist}
                            disabled={!interviewDate || !!processing}
                        >
                            {processing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Confirm Shortlist
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
