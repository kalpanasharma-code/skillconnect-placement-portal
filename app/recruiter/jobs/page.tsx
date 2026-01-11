"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Briefcase, ChevronRight, Plus, Search, Calendar, MapPin, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useJobs } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function RecruiterJobsPage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [ready, setReady] = useState(false)

    const { jobs, isLoading: jobsLoading } = useJobs("recruiter")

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
                        <h1 className="text-3xl font-bold tracking-tight mb-2">Manage Jobs</h1>
                        <p className="text-muted-foreground">View and manage all your active job listings.</p>
                    </div>
                    <Link href="/recruiter/post">
                        <Button className="bg-primary text-primary-foreground font-bold gap-2">
                            <Plus className="h-4 w-4" />
                            Post New Job
                        </Button>
                    </Link>
                </div>

                <div className="space-y-4">
                    {jobsLoading ? (
                        Array(3).fill(0).map((_, i) => (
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
                                className="border-white/10 bg-card/30 hover:bg-card/50 transition-colors cursor-pointer group"
                            >
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                        <div className="flex items-start gap-4">
                                            <div className="h-12 w-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                                                <Briefcase className="h-6 w-6 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors mb-2">{job.title}</h3>
                                                <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                                    <span className="flex items-center gap-1">
                                                        <Briefcase className="h-3 w-3" /> {job.company}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" /> {job.location || "Remote"}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" /> Deadline: {job.deadline ? new Date(job.deadline).toLocaleDateString() : "N/A"}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 self-end md:self-auto">
                                            <div className="text-right mr-4">
                                                <p className="text-sm font-bold text-white/90">{job.applicantsCount || 0} Applicants</p>
                                                <div className="flex flex-col">
                                                    <span className="text-[10px] text-primary">{job.shortlistedCount || 0} Shortlisted</span>
                                                    <span className="text-[10px] text-emerald-500">{job.placedCount || 0} Placed</span>
                                                </div>
                                            </div>
                                            <Link href={`/recruiter/jobs/${job._id}`}>
                                                <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 hover:text-primary transition-colors">
                                                    Manage
                                                </Button>
                                            </Link>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="border-dashed border-white/10 bg-transparent py-16">
                            <CardContent className="flex flex-col items-center justify-center text-center">
                                <div className="p-4 bg-white/5 rounded-full mb-4">
                                    <Search className="h-10 w-10 text-muted-foreground opacity-20" />
                                </div>
                                <h3 className="text-xl font-bold mb-2">No Active Jobs</h3>
                                <p className="text-muted-foreground mb-6 max-w-sm">
                                    You haven't posted any jobs yet. Create your first job posting to start hiring.
                                </p>
                                <Link href="/recruiter/post">
                                    <Button size="lg" className="font-bold">
                                        Create Job Posting
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </main>
        </div>
    )
}
