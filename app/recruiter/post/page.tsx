"use client"

import type React from "react"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Loader2, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { createJob } from "@/lib/api-client"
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

export default function PostJobPage() {
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [selectedDepts, setSelectedDepts] = useState<string[]>([])
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.target as HTMLFormElement)

    // Parse salary
    const minSalary = Number(formData.get("minSalary")) * 100000 // Convert Lakhs to absolute
    const maxSalary = Number(formData.get("maxSalary")) * 100000

    // Parse eligibility
    const departments = selectedDepts
    const graduationYear = (formData.get("batch") as string).split(",").map(y => Number(y.trim()))
    const minCGPA = Number(formData.get("minCGPA"))
    const maxBacklogs = Number(formData.get("maxBacklogs") || 0)
    const min10th = Number(formData.get("min10th") || 0)
    const min12th = Number(formData.get("min12th") || 0)

    try {
      await createJob({
        title: formData.get("title"),
        type: formData.get("type"),
        location: formData.get("location"),
        description: formData.get("description"),
        deadline: formData.get("deadline"),
        salary: { min: minSalary, max: maxSalary },
        eligibility: { departments, minCGPA, maxBacklogs, min10th, min12th, graduationYear }
      })

      setSubmitted(true)
      toast({
        title: "Job Posted",
        description: "Your job posting is now live and visible to students.",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to post job. Please check your inputs.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar role="recruiter" />
        <main className="flex-1 flex items-center justify-center p-4">
          <Card className="w-full max-w-md border-white/10 bg-card/50 backdrop-blur-xl text-center">
            <CardHeader>
              <div className="mx-auto p-3 bg-emerald-500/20 rounded-full w-fit mb-4">
                <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              </div>
              <CardTitle className="text-2xl font-bold">Job Posted Successfully!</CardTitle>
              <CardDescription>
                Students can now view and apply for the role. You can track applications in your dashboard.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-3">
              <Button className="w-full font-bold" onClick={() => router.push("/recruiter")}>
                Go to Dashboard
              </Button>
              <Button
                variant="outline"
                className="w-full border-white/10 bg-transparent"
                onClick={() => setSubmitted(false)}
              >
                Post Another Job
              </Button>
            </CardFooter>
          </Card>
        </main>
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

        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Post a New Job</h1>
          <p className="text-muted-foreground mb-8">Reach the best talent by providing detailed job information.</p>

          <Card className="border-white/10 bg-card/50 backdrop-blur-sm">
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Job Title / Role</Label>
                    <Input
                      id="title"
                      name="title"
                      placeholder="e.g. Software Engineer I"
                      required
                      className="bg-white/5 border-white/10 focus:border-primary/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Job Type</Label>
                    <Select name="type" defaultValue="full-time">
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
                      <Input id="minSalary" name="minSalary" placeholder="Min (e.g. 10)" type="number" step="0.1" required className="bg-white/5 border-white/10" />
                      <Input id="maxSalary" name="maxSalary" placeholder="Max (e.g. 15)" type="number" step="0.1" required className="bg-white/5 border-white/10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      placeholder="e.g. Bangalore, Remote"
                      required
                      className="bg-white/5 border-white/10 focus:border-primary/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline">Application Deadline</Label>
                  <Input
                    id="deadline"
                    name="deadline"
                    type="date"
                    required
                    className="bg-white/5 border-white/10 focus:border-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Job Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Describe the role, responsibilities, and team..."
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
                        <p className="text-sm text-muted-foreground">No departments selected. Job will be "Open to All".</p>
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
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="minCGPA">Min CGPA</Label>
                    <Input id="minCGPA" name="minCGPA" type="number" step="0.1" placeholder="e.g. 7.5" required className="bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="maxBacklogs">Max Backlogs</Label>
                    <Input id="maxBacklogs" name="maxBacklogs" type="number" defaultValue="0" min="0" required className="bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="batch">Eligible Batches</Label>
                    <Input id="batch" name="batch" placeholder="2024, 2025" required className="bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min10th">Min 10th (%)</Label>
                    <Input id="min10th" name="min10th" type="number" defaultValue="60" min="0" max="100" required className="bg-white/5 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="min12th">Min 12th (%)</Label>
                    <Input id="min12th" name="min12th" type="number" defaultValue="60" min="0" max="100" required className="bg-white/5 border-white/10" />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-white/5 pt-6 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" className="font-bold px-8" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Publish Job Drive
                </Button>
              </CardFooter>
            </form>
          </Card>
        </div>
      </main >
    </div >
  )
}
