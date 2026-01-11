"use client"

import { Navbar } from "@/components/navbar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ArrowLeft, User, Phone, BookOpen, GraduationCap, Link2, FileText, Mail, FileCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useStudentProfile } from "@/lib/api-client"
import { EditProfileDialog } from "@/components/student/EditProfileDialog" // Adjust import path
import { useToast } from "@/hooks/use-toast"

export default function StudentProfilePage() {
    const router = useRouter()
    const { profile, isLoading, isError, mutate } = useStudentProfile()
    const [user, setUser] = useState<any>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

    // Auth check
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
    }, [router])

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar role="student" />
                <main className="container mx-auto px-4 pt-8">
                    <div className="flex items-center gap-4 mb-8">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-8 w-48" />
                    </div>
                    <div className="grid gap-6">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                </main>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-background text-center pt-20">
                <h1 className="text-2xl font-bold text-destructive">Failed to load profile</h1>
                <Button variant="link" onClick={() => router.back()}>Go Back</Button>
            </div>
        )
    }

    const isProfileComplete = profile?.phone && profile?.skills?.length > 0 && profile?.resume && profile?.cgpa && profile?.department && profile?.graduationYear

    return (
        <div className="min-h-screen bg-background pb-12">
            <Navbar role="student" />

            <main className="container mx-auto px-4 pt-8 max-w-4xl">
                <Button
                    variant="ghost"
                    className="mb-6 pl-0 hover:bg-transparent hover:text-primary gap-2"
                    onClick={() => router.push("/student")}
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Dashboard
                </Button>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
                        <p className="text-muted-foreground mt-1">Manage your professional information and documents</p>
                    </div>
                    <Button onClick={() => setIsEditDialogOpen(true)} className="gap-2">
                        <User className="h-4 w-4" />
                        Edit Profile
                    </Button>
                </div>

                {!isProfileComplete && (
                    <Alert className="mb-8 border-amber-500/20 bg-amber-500/10 text-amber-500">
                        <AlertDescription className="font-medium flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            Your profile is incomplete. Complete it to improve your chances of easy application.
                        </AlertDescription>
                    </Alert>
                )}

                <div className="grid gap-6">
                    {/* Personal Information */}
                    <Card className="border-white/10 bg-card/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <User className="h-5 w-5 text-primary" />
                                Personal Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid sm:grid-cols-2 gap-y-6 gap-x-12">
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Full Name</Label>
                                <p className="text-base font-medium mt-1">{user?.name || "N/A"}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Email Address</Label>
                                <p className="text-base font-medium mt-1">{user?.email || "N/A"}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Phone Number</Label>
                                <p className="text-base font-medium mt-1 flex items-center gap-2">
                                    {profile?.phone || <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Roll Number</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.rollNumber || <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Academic Details */}
                    <Card className="border-white/10 bg-card/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <GraduationCap className="h-5 w-5 text-primary" />
                                Academic Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid sm:grid-cols-2 gap-y-6 gap-x-12">
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Department</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.department || <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Branch</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.branch || <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Graduation Year</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.graduationYear || <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Current CGPA</Label>
                                <p className="text-base font-medium mt-1 text-emerald-500 font-bold">
                                    {profile?.cgpa || <span className="text-muted-foreground italic text-sm font-normal">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Active Backlogs</Label>
                                <p className={`text-base font-medium mt-1 ${profile?.backlogs > 0 ? "text-destructive" : "text-emerald-500"}`}>
                                    {profile?.backlogs !== undefined ? profile.backlogs : "N/A"}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">10th Marks (%)</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.tenthMarks !== undefined ? `${profile.tenthMarks}%` : <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                            <div>
                                <Label className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">12th Marks (%)</Label>
                                <p className="text-base font-medium mt-1">
                                    {profile?.twelfthMarks !== undefined ? `${profile.twelfthMarks}%` : <span className="text-muted-foreground italic text-sm">Not added</span>}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Skills & Resume */}
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card className="border-white/10 bg-card/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <BookOpen className="h-5 w-5 text-primary" />
                                    Skills
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {profile?.skills && profile.skills.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {profile.skills.map((skill: string, i: number) => (
                                            <Badge key={i} variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">No skills added yet.</p>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-white/10 bg-card/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg">
                                    <FileCheck className="h-5 w-5 text-primary" />
                                    Resume
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {profile?.resume ? (
                                    <div className="flex flex-col gap-3">
                                        <div className="p-3 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between group">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 bg-red-500/10 flex items-center justify-center rounded text-red-500">
                                                    <FileText className="h-4 w-4" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-medium">Resume PDF</span>
                                                    <span className="text-xs text-muted-foreground">Linked Document</span>
                                                </div>
                                            </div>
                                            <a
                                                href={profile.resume}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                            >
                                                <Link2 className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                                            </a>
                                        </div>
                                        <Button variant="outline" className="w-full text-xs" onClick={() => setIsEditDialogOpen(true)}>
                                            Update Link
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="text-center py-6 border border-dashed border-white/10 rounded-lg">
                                        <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-20" />
                                        <p className="text-sm text-muted-foreground mb-3">No resume linked</p>
                                        <Button size="sm" onClick={() => setIsEditDialogOpen(true)}>Add Link</Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>

            {profile && (
                <EditProfileDialog
                    open={isEditDialogOpen}
                    onOpenChange={setIsEditDialogOpen}
                    initialData={profile}
                    onSuccess={() => mutate()}
                />
            )}
        </div>
    )
}

function Label({ className, children, ...props }: any) {
    return <p className={`mb-1 ${className}`} {...props}>{children}</p>
}
