"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Users, Search, ArrowLeft, Loader2, FileText, CheckCircle2, XCircle, Filter, Briefcase } from "lucide-react"
import Link from "next/link"
import { useAllApplications, updateApplicationStatus } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/hooks/use-toast"
import { Input } from "@/components/ui/input"

export default function RecruiterApplicantsPage() {
    const router = useRouter()
    const { toast } = useToast()
    const [user, setUser] = useState<any>(null)
    const [ready, setReady] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")

    const { applications, isLoading, mutate } = useAllApplications(ready)
    const [processing, setProcessing] = useState<string | null>(null)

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

    const handleAction = async (e: React.MouseEvent, appId: string, action: "accept" | "reject" | "place") => {
        e.stopPropagation()
        setProcessing(appId)
        try {
            const status = action === "accept" ? "shortlisted" : action === "place" ? "placed" : "rejected"
            await updateApplicationStatus(appId, status)
            toast({
                title: action === "accept" ? "Application Shortlisted" : action === "place" ? "Student Placed" : "Application Rejected",
                description: `Candidate has been ${status}.`
            })
            mutate()
        } catch (error) {
            toast({ title: "Error", description: "Failed to update application", variant: "destructive" })
        } finally {
            setProcessing(null)
        }
    }

    const filteredApps = applications.filter((app: any) => {
        const matchesSearch =
            app.studentId?.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.jobId?.title?.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesStatus = statusFilter === "all" || app.status === statusFilter

        return matchesSearch && matchesStatus
    })

    if (!ready || isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Skeleton className="h-12 w-12 rounded-full" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background pb-12">
            <Navbar role="recruiter" />

            <main className="container mx-auto px-4 pt-8">
                <Link
                    href="/recruiter"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
                >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </Link>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight mb-2">All Applicants</h1>
                        <p className="text-muted-foreground">Review and manage candidates across all your job postings.</p>
                    </div>
                </div>

                {/* Filters */}
                <Card className="border-white/10 bg-card/50 backdrop-blur-sm mb-8">
                    <CardContent className="p-4 flex flex-col md:row items-center gap-4">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by student name or job title..."
                                className="pl-9 bg-white/5 border-white/10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <select
                                className="bg-white/5 border-white/10 rounded-md px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary h-10"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">All Statuses</option>
                                <option value="applied">Pending</option>
                                <option value="shortlisted">Shortlisted</option>
                                <option value="placed">Placed</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>
                    </CardContent>
                </Card>

                {/* Applicants List */}
                <div className="space-y-4">
                    {filteredApps.length > 0 ? (
                        filteredApps.map((app: any) => (
                            <Card key={app._id} className="border-white/10 bg-card/30 hover:bg-card/40 transition-colors">
                                <CardContent className="p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
                                    <div className="flex items-center gap-4 w-full lg:w-auto">
                                        <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center font-bold text-lg text-primary shrink-0">
                                            {app.studentId?.userId?.name?.charAt(0) || "U"}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-lg">{app.studentId?.userId?.name || "Unknown Student"}</h3>
                                                <Badge variant="outline" className={`capitalize text-[10px] ${app.status === "placed" ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5" :
                                                    app.status === "shortlisted" ? "text-primary border-primary/20 bg-primary/5" :
                                                        app.status === "rejected" ? "text-destructive border-destructive/20 bg-destructive/5" : ""
                                                    }`}>
                                                    {app.status}
                                                </Badge>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1.5">
                                                    <Briefcase className="h-3.5 w-3.5" /> {app.jobId?.title || "Deleted Job"}
                                                </span>
                                                <span>Applied on {new Date(app.appliedAt).toLocaleDateString()}</span>
                                                <span className="text-emerald-500 font-bold">{app.matchScore || 0}% Match</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
                                        {app.studentId?.resume && (
                                            <a href={app.studentId.resume} target="_blank" rel="noopener noreferrer">
                                                <Button variant="outline" size="sm" className="gap-2 h-9">
                                                    <FileText className="h-4 w-4" />
                                                    Resume
                                                </Button>
                                            </a>
                                        )}

                                        {(app.status === "applied" || app.status === "shortlisted") && (
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    className={`h-9 ${app.status === "shortlisted" ? "bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 border" : "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-emerald-500/20 border"}`}
                                                    onClick={(e) => handleAction(e, app._id, app.status === "applied" ? "accept" : "place")}
                                                    disabled={!!processing}
                                                >
                                                    {processing === app._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <>
                                                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                                                        {app.status === "applied" ? "Shortlist" : "Mark as Placed"}
                                                    </>}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:bg-destructive/10 h-9"
                                                    onClick={(e) => handleAction(e, app._id, "reject")}
                                                    disabled={!!processing}
                                                >
                                                    <XCircle className="h-4 w-4 mr-1.5" /> Reject
                                                </Button>
                                            </div>
                                        )}

                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                            onClick={() => router.push(`/recruiter/jobs/${app.jobId?._id}?from=applicants`)}
                                        >
                                            View Job Details
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="border-dashed border-white/10 bg-transparent py-16">
                            <CardContent className="flex flex-col items-center justify-center text-center">
                                <Users className="h-10 w-10 text-muted-foreground opacity-20 mb-4" />
                                <h3 className="font-bold mb-1">No applicants found</h3>
                                <p className="text-muted-foreground text-sm">
                                    Try adjusting your search terms or filters.
                                </p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    )
}
