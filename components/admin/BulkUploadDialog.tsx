"use client"

import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Upload, FileDown, AlertCircle, CheckCircle2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

interface BulkUploadDialogProps {
    onSuccess: () => void
}

export function BulkUploadDialog({ onSuccess }: BulkUploadDialogProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<{ success: number; failed: number; errors: string[] } | null>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
            setResult(null)
        }
    }

    const parseCSV = (text: string) => {
        const lines = text.split("\n")
        const headers = lines[0].split(",").map(h => h.trim().toLowerCase())

        return lines.slice(1).filter(line => line.trim()).map(line => {
            const values = line.split(",").map(v => v.trim())
            const obj: any = {}
            headers.forEach((header, i) => {
                obj[header] = values[i]
            })
            return obj
        })
    }

    const handleSubmit = async () => {
        if (!file) return
        setLoading(true)

        try {
            const text = await file.text()
            const students = parseCSV(text)

            const token = localStorage.getItem("token")
            const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

            const res = await fetch(`${API_BASE}/api/admin/users/bulk`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ students })
            })

            const data = await res.json()
            if (data.success) {
                setResult(data.data)
                onSuccess()
            } else {
                throw new Error(data.message)
            }
        } catch (err: any) {
            console.error(err)
            alert(err.message || "Failed to upload students")
        } finally {
            setLoading(false)
        }
    }

    const downloadTemplate = () => {
        const csvContent = "name,email,rollNumber,department,branch,cgpa,graduationYear\nJohn Doe,john@example.com,CS001,Computer Science,CSE,8.5,2025"
        const blob = new Blob([csvContent], { type: "text/csv" })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = "student_template.csv"
        a.click()
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                    <Upload className="h-4 w-4" />
                    Bulk Upload Students
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Bulk Upload Students</DialogTitle>
                    <DialogDescription>
                        Upload a CSV file with student details. This will create user accounts and profiles.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="flex justify-between items-center">
                        <Label>Download CSV Template</Label>
                        <Button variant="ghost" size="sm" onClick={downloadTemplate} className="gap-2 text-primary">
                            <FileDown className="h-4 w-4" />
                            Template.csv
                        </Button>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="csv-file">Choose CSV File</Label>
                        <div className="border-2 border-dashed border-white/10 rounded-lg p-8 text-center hover:bg-white/5 transition-colors cursor-pointer relative">
                            <input
                                id="csv-file"
                                type="file"
                                accept=".csv"
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                            />
                            <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                            <p className="text-sm text-muted-foreground">
                                {file ? file.name : "Click or drag to upload student CSV"}
                            </p>
                        </div>
                    </div>

                    {result && (
                        <Alert className={result.failed === 0 ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}>
                            {result.failed === 0 ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                            <AlertTitle>{result.failed === 0 ? "Success!" : "Completed with errors"}</AlertTitle>
                            <AlertDescription>
                                {result.success} students created successfully. {result.failed} failed.
                                {result.errors.length > 0 && (
                                    <ul className="mt-2 text-xs list-disc pl-4 opacity-80 max-h-24 overflow-y-auto">
                                        {result.errors.slice(0, 5).map((err, i) => (
                                            <li key={i}>{err}</li>
                                        ))}
                                        {result.errors.length > 5 && <li>...and {result.errors.length - 5} more</li>}
                                    </ul>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>
                        Close
                    </Button>
                    <Button onClick={handleSubmit} disabled={!file || loading}>
                        {loading ? "Uploading..." : "Start Upload"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
