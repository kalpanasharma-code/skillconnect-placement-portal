"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useJob, updateJob } from "@/lib/api-client"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { X } from "lucide-react"

const DEPARTMENTS = [
    "Computer Science (CSE)",
    "Information Technology (IT)",
    "Electronics & Communication (ECE)",
    "Electrical Engineering (EE)",
    "Mechanical Engineering (ME)",
    "Civil Engineering (CE)",
    "Chemical Engineering (CHE)"
]

export default function EditJobPage() {
    const [loading, setLoading] = useState(false)
    const [initializing, setInitializing] = useState(true)
    const router = useRouter()
    const params = useParams()
    const { toast } = useToast()
    const jobId = params.id as string

    const { job, isLoading: jobLoading } = useJob(jobId)

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        type: "",
        minSalary: "",
        maxSalary: "",
        location: "",
        deadline: "",
        description: "",
        minCGPA: "",
        batch: ""
    })
    const [selectedDepts, setSelectedDepts] = useState<string[]>([])

    useEffect(() => {
        if (job) {
            setFormData({
                title: job.title || "",
                type: job.type || "full-time",
                minSalary: job.salary?.min ? (job.salary.min / 100000).toString() : "",
                maxSalary: job.salary?.max ? (job.salary.max / 100000).toString() : "",
                location: job.location || "",
                deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : "",
                description: job.description || "",
                minCGPA: job.eligibility?.minCGPA?.toString() || "",
                batch: job.eligibility?.graduationYear?.join(", ") || ""
            })
            setSelectedDepts(job.eligibility?.departments || [])
            setInitializing(false)
        }
    }, [job])

    // Wait, the "Post Job" page uses singular inputs. The Job Schema uses structured objects for salary and eligibility.
    // If "Post Job" sends `ctc` and `eligibility` as strings, they are likely being dropped by Mongoose if strict mode is on (default).
    // I should probably fix that too, but for now let's focus on "Edit".
    // I will simplify the edit to just common string fields that definitely exist: title, company, description, location.

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value })
    }

    const handleSelectChange = (value: string) => {
        setFormData({ ...formData, type: value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            await updateJob(jobId, {
                title: formData.title,
                type: formData.type,
                location: formData.location,
                deadline: formData.deadline,
                description: formData.description,
                salary: {
                    min: Number(formData.minSalary) * 100000,
                    max: Number(formData.maxSalary) * 100000
                },
                eligibility: {
                    departments: selectedDepts,
                    minCGPA: Number(formData.minCGPA),
                    graduationYear: formData.batch.split(",").map(y => Number(y.trim())).filter(y => !isNaN(y))
                }
            })

            toast({
                title: "Job Updated",
                description: "Your job posting has been successfully updated.",
            })
            router.push(`/recruiter/jobs/${jobId}`)
        } catch (error) {
            toast({
                title: "Error",
                description: "Failed to update job.",
                variant: "destructive"
            })
        } finally {
            setLoading(false)
        }
    }

    if (jobLoading || initializing) {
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
                    href={`/recruiter/jobs/${jobId}`}
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6 group"
                >
                    <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Job Details
                </Link>

                <div className="max-w-2xl mx-auto">
                    <h1 className="text-3xl font-bold tracking-tight mb-2">Edit Job Posting</h1>
                    <p className="text-muted-foreground mb-8">Update the details of your job listing.</p>

                    <Card className="border-white/10 bg-card/50 backdrop-blur-sm">
                        <form onSubmit={handleSubmit}>
                            <CardContent className="space-y-6 pt-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Job Title / Role</Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={handleChange}
                                            required
                                            className="bg-white/5 border-white/10 focus:border-primary/50"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="type">Job Type</Label>
                                        <Select value={formData.type} onValueChange={handleSelectChange}>
                                            <SelectTrigger className="bg-white/5 border-white/10">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="full-time">Full-time</SelectItem>
                                                <SelectItem value="internship">Internship</SelectItem>
                                                <SelectItem value="contract">Contract</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Salary Range (LPA)</Label>
                                        <div className="flex gap-2">
                                            <Input id="minSalary" value={formData.minSalary} onChange={handleChange} placeholder="Min" type="number" step="0.1" required className="bg-white/5 border-white/10" />
                                            <Input id="maxSalary" value={formData.maxSalary} onChange={handleChange} placeholder="Max" type="number" step="0.1" required className="bg-white/5 border-white/10" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="location">Location</Label>
                                        <Input
                                            id="location"
                                            value={formData.location}
                                            onChange={handleChange}
                                            required
                                            className="bg-white/5 border-white/10 focus:border-primary/50"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="deadline">Application Deadline</Label>
                                    <Input
                                        id="deadline"
                                        type="date"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        required
                                        className="bg-white/5 border-white/10 focus:border-primary/50"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Job Description</Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="min-h-[120px] bg-white/5 border-white/10 focus:border-primary/50"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="md:col-span-2 space-y-3">
                                        <Label>Eligible Departments</Label>
                                        <Select
                                            onValueChange={(value) => {
                                                if (!selectedDepts.includes(value)) {
                                                    setSelectedDepts([...selectedDepts, value])
                                                }
                                            }}
                                        >
                                            <SelectTrigger className="bg-white/5 border-white/10">
                                                <SelectValue placeholder="Add Department" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {DEPARTMENTS.map(dept => (
                                                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {selectedDepts.length === 0 && (
                                                <p className="text-sm text-muted-foreground">No departments selected.</p>
                                            )}
                                            {selectedDepts.map(dept => (
                                                <Badge key={dept} variant="secondary" className="bg-primary/20 hover:bg-primary/30 text-primary border-primary/20 gap-1 pr-1">
                                                    {dept}
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedDepts(selectedDepts.filter(d => d !== dept))}
                                                        className="rounded-full hover:bg-primary/20 p-0.5"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="minCGPA">Min CGPA</Label>
                                        <Input id="minCGPA" value={formData.minCGPA} onChange={handleChange} type="number" step="0.1" placeholder="7.5" required className="bg-white/5 border-white/10" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="batch">Eligible Batches</Label>
                                        <Input id="batch" value={formData.batch} onChange={handleChange} placeholder="2024, 2025" required className="bg-white/5 border-white/10" />
                                    </div>
                                </div>

                            </CardContent>
                            <CardFooter className="border-t border-white/5 pt-6 flex justify-end gap-3">
                                <Button type="button" variant="ghost" onClick={() => router.back()}>
                                    Cancel
                                </Button>
                                <Button type="submit" className="font-bold px-8" disabled={loading}>
                                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                    Save Changes
                                </Button>
                            </CardFooter>
                        </form>
                    </Card>
                </div>
            </main>
        </div>
    )
}
