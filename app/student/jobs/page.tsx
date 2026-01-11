
"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useJobs, useStudentProfile } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2, MapPin, Banknote, Clock, Briefcase, ArrowLeft } from "lucide-react"
import { useRouter } from "next/navigation"

export default function StudentJobsPage() {
    const router = useRouter()
    const { jobs, isLoading: jobsLoading, isError: jobsError } = useJobs()
    const { profile, isLoading: profileLoading } = useStudentProfile()

    const isLoading = jobsLoading || profileLoading
    const isError = jobsError

    const checkEligibility = (job: any) => {
        if (!profile) return { eligible: true, reason: "" }

        // CGPA check
        if (job.eligibility?.minCGPA && profile.cgpa < job.eligibility.minCGPA) {
            return { eligible: false, reason: `CGPA < ${job.eligibility.minCGPA}` }
        }

        // Backlogs check
        if (job.eligibility?.maxBacklogs !== undefined && profile.backlogs > job.eligibility.maxBacklogs) {
            return { eligible: false, reason: `Backlogs > ${job.eligibility.maxBacklogs}` }
        }

        // Department check
        if (job.eligibility?.departments?.length > 0) {
            const studentDept = profile.department || ""
            const isEligibleDept = job.eligibility.departments.some((d: string) =>
                d.toLowerCase().trim() === studentDept.toLowerCase().trim()
            )
            if (!isEligibleDept) {
                return { eligible: false, reason: "Department mismatch" }
            }
        }

        return { eligible: true, reason: "" }
    }

    const formatSalary = (salary: any) => {
        if (!salary) return "Not specified"
        if (typeof salary === "string") return salary
        if (salary.min && salary.max) {
            return `₹${(salary.min / 100000).toFixed(1)}L - ₹${(salary.max / 100000).toFixed(1)}L`
        }
        return "Not specified"
    }

    return (
        <div className="min-h-screen bg-background pb-12">
            <Navbar role="student" />

            <main className="container mx-auto px-4 pt-8">
                <Button
                    variant="ghost"
                    className="mb-6 pl-0 hover:bg-transparent hover:text-primary gap-2"
                    onClick={() => router.push("/student")}
                >
                    <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </Button>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Browse Jobs</h1>
                    <p className="text-muted-foreground">Explore and apply for open positions.</p>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <Card key={i} className="border-white/10 bg-card/50">
                                <CardHeader>
                                    <Skeleton className="h-8 w-3/4 mb-2" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-20 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : isError ? (
                    <div className="text-center py-12">
                        <p className="text-destructive">Failed to load jobs. Please try again later.</p>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">No jobs available at the moment.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobs.map((job: any) => (
                            <Card key={job._id} className="border-white/10 bg-card/50 hover:bg-card/80 transition-colors flex flex-col">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <CardTitle className="text-xl mb-1">{job.title}</CardTitle>
                                            <CardDescription className="flex items-center gap-1">
                                                <Building2 className="h-3 w-3" /> {job.company}
                                            </CardDescription>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <Badge variant={job.type === 'internship' ? 'secondary' : 'default'}>
                                                {job.type}
                                            </Badge>
                                            {(() => {
                                                const { eligible, reason } = checkEligibility(job);
                                                return eligible ? (
                                                    <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                                                        Eligible
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline" title={reason} className="text-[10px] bg-destructive/10 text-destructive border-destructive/20 cursor-help">
                                                        Not Eligible
                                                    </Badge>
                                                )
                                            })()}
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 space-y-4">
                                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4" /> {job.location}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Banknote className="h-4 w-4" /> {formatSalary(job.salary)}
                                        </div>
                                        <div className="flex items-center gap-2 col-span-2">
                                            <Clock className="h-4 w-4" /> Deadline: {new Date(job.deadline).toLocaleDateString()}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {job.requirements.slice(0, 3).map((req: string) => (
                                            <Badge key={req} variant="outline" className="text-xs bg-white/5">
                                                {req}
                                            </Badge>
                                        ))}
                                        {job.requirements.length > 3 && (
                                            <Badge variant="outline" className="text-xs bg-white/5">+{job.requirements.length - 3}</Badge>
                                        )}
                                    </div>
                                </CardContent>
                                <CardFooter className="pt-4 border-t border-white/5">
                                    <Button className="w-full gap-2" onClick={() => router.push(`/student/jobs/${job._id}`)}>
                                        <Briefcase className="h-4 w-4" /> View Details
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
        </div>
    )
}
