
"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useJob, useApplications, applyForJob, useStudentProfile } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { Building2, MapPin, Banknote, Clock, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react"
import { useRouter, useParams, useSearchParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useState, useEffect } from "react"
import { XCircle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function JobDetailsPage() {
    const router = useRouter()
    const params = useParams()
    const searchParams = useSearchParams()
    const { toast } = useToast()
    const id = params.id as string

    const fromDashboard = searchParams.get("from") === "dashboard"
    const backLink = fromDashboard ? "/student" : "/student/jobs"
    const backText = fromDashboard ? "Back to Dashboard" : "Back to Jobs"

    const { job, isLoading: jobLoading, isError } = useJob(id)
    const { profile, isLoading: profileLoading } = useStudentProfile()

    const isLoading = jobLoading || profileLoading
    const [user, setUser] = useState<any>(null)
    const [ready, setReady] = useState(false)
    const { applications, mutate: mutateApps } = useApplications(user?.id)

    const [applying, setApplying] = useState(false)

    // Check application status
    const existingApplication = applications?.find((app: any) => app.jobId?._id === id || app.jobId === id)
    const hasApplied = !!existingApplication

    const checkEligibility = () => {
        if (!profile || !job) return { eligible: true, reason: "" }

        if (job.eligibility?.minCGPA && profile.cgpa < job.eligibility.minCGPA) {
            return { eligible: false, reason: `Minimum CGPA required is ${job.eligibility.minCGPA}` }
        }

        if (job.eligibility?.maxBacklogs !== undefined && profile.backlogs > job.eligibility.maxBacklogs) {
            return { eligible: false, reason: `Maximum backlogs allowed: ${job.eligibility.maxBacklogs}` }
        }

        if (job.eligibility?.departments?.length > 0) {
            const studentDept = profile.department || ""
            const isEligibleDept = job.eligibility.departments.some((d: string) =>
                d.toLowerCase().trim() === studentDept.toLowerCase().trim()
            )
            if (!isEligibleDept) {
                return { eligible: false, reason: "Your department is not eligible for this role" }
            }
        }

        return { eligible: true, reason: "" }
    }

    const { eligible, reason } = checkEligibility()

    // Status Logic:
    // Only show applied/status if student has applied to THIS specific job.
    // Placement in other jobs should not block applying here.

    // Derived status for display
    const applicationStatus = existingApplication?.status || null

    useEffect(() => {
        const storedUser = localStorage.getItem("user")
        if (storedUser) {
            setUser(JSON.parse(storedUser))
            setReady(true)
        }
    }, [])

    const formatSalary = (salary: any) => {
        if (!salary) return "Not specified"
        if (typeof salary === "string") return salary
        if (salary.min && salary.max) {
            return `₹${(salary.min / 100000).toFixed(1)}L - ₹${(salary.max / 100000).toFixed(1)}L`
        }
        return "Not specified"
    }

    const handleApply = async () => {
        setApplying(true)
        try {
            await applyForJob(id)
            // Immediately refresh applications list
            await mutateApps()

            toast({
                title: "Application Submitted",
                description: "You have successfully applied for this position.",
            })
        } catch (error: any) {
            toast({
                title: "Application Failed",
                description: error.message || "Something went wrong. Please try again.",
                variant: "destructive",
            })
        } finally {
            setApplying(false)
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background pb-12">
                <Navbar role="student" />
                <main className="container mx-auto px-4 pt-8">
                    <Skeleton className="h-10 w-32 mb-6" />
                    <Skeleton className="h-64 w-full rounded-xl" />
                </main>
            </div>
        )
    }

    if (isError || !job) {
        return (
            <div className="min-h-screen bg-background pb-12">
                <Navbar role="student" />
                <main className="container mx-auto px-4 pt-8 text-center">
                    <div className="max-w-md mx-auto mt-12">
                        <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
                        <h1 className="text-2xl font-bold mb-2">Job Not Found</h1>
                        <p className="text-muted-foreground mb-6">The job you are looking for does not exist or has been removed.</p>
                        <Button onClick={() => router.push(backLink)}>
                            <ArrowLeft className="h-4 w-4 mr-2" /> {backText}
                        </Button>
                    </div>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background pb-12">
            <Navbar role="student" />

            <main className="container mx-auto px-4 pt-8 max-w-4xl">
                <Button
                    variant="ghost"
                    className="mb-6 pl-0 hover:bg-transparent hover:text-primary gap-2"
                    onClick={() => router.push(backLink)}
                >
                    <ArrowLeft className="h-4 w-4" /> {backText}
                </Button>

                <Card className="border-white/10 bg-card/50 overflow-hidden">
                    <div className="border-b border-white/10 p-6 md:p-8 bg-white/5">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold mb-2">{job.title}</h1>
                                <div className="flex items-center gap-2 text-muted-foreground mb-4">
                                    <Building2 className="h-5 w-5" />
                                    <span className="font-medium text-foreground">{job.company}</span>
                                    <span>•</span>
                                    <MapPin className="h-4 w-4" /> {job.location}
                                </div>
                                <div className="flex flex-wrap gap-2 text-sm">
                                    <Badge variant="outline" className="bg-background/50 h-7">
                                        <Banknote className="h-3 w-3 mr-1" /> {formatSalary(job.salary)}
                                    </Badge>
                                    <Badge variant="outline" className="bg-background/50 h-7 capitalize">
                                        <Clock className="h-3 w-3 mr-1" /> {job.type}
                                    </Badge>
                                    <Badge variant="outline" className="bg-background/50 h-7">
                                        Deadline: {new Date(job.deadline).toLocaleDateString()}
                                    </Badge>
                                </div>
                            </div>
                            {hasApplied ? (
                                <div className={`px-4 py-2 rounded-lg flex items-center gap-2 font-bold animate-in fade-in zoom-in duration-300 border ${applicationStatus === "placed" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
                                    applicationStatus === "rejected" ? "bg-red-500/10 text-red-500 border-red-500/20" :
                                        applicationStatus === "shortlisted" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                            "bg-blue-500/10 text-blue-500 border-blue-500/20"
                                    }`}>
                                    {applicationStatus === "rejected" ? <XCircle className="h-5 w-5" /> : <CheckCircle2 className="h-5 w-5" />}
                                    <span className="capitalize">{applicationStatus}</span>
                                </div>
                            ) : !eligible ? (
                                <div className="flex flex-col items-end gap-2">
                                    <Button size="lg" className="font-bold min-w-[140px] opacity-50 cursor-not-allowed" disabled>
                                        Ineligible
                                    </Button>
                                    <span className="text-[10px] text-destructive max-w-[200px] text-right">{reason}</span>
                                </div>
                            ) : (
                                <Button size="lg" className="font-bold min-w-[140px]" onClick={handleApply} disabled={applying || !ready}>
                                    {applying ? "Applying..." : "Apply Now"}
                                </Button>
                            )}
                        </div>
                    </div>

                    <CardContent className="p-6 md:p-8 space-y-8">
                        <section>
                            <h2 className="text-xl font-bold mb-4">Job Description</h2>
                            <div className="prose prose-invert max-w-none text-muted-foreground whitespace-pre-line">
                                {job.description}
                            </div>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold mb-4">Requirements & Skills</h2>
                            <div className="flex flex-wrap gap-2">
                                {job.requirements.map((req: string) => (
                                    <Badge key={req} className="px-3 py-1 text-sm bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors">
                                        {req}
                                    </Badge>
                                ))}
                            </div>
                        </section>

                        {job.eligibility && (
                            <section className="bg-white/5 rounded-xl p-6 border border-white/5">
                                <h2 className="text-lg font-bold mb-4">Eligibility Criteria</h2>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li className="flex justify-between">
                                        <span>Departments:</span>
                                        <span className="font-medium text-foreground">{job.eligibility.departments.join(", ")}</span>
                                    </li>
                                    <li className="flex justify-between">
                                        <span>Minimum CGPA:</span>
                                        <span className="font-medium text-foreground">{job.eligibility.minCGPA}</span>
                                    </li>
                                    <li className="flex justify-between">
                                        <span>Graduation Year:</span>
                                        <span className="font-medium text-foreground">{job.eligibility.graduationYear.join(", ")}</span>
                                    </li>
                                </ul>
                            </section>
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    )
}
