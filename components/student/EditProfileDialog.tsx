
import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { updateStudentProfile } from "@/lib/api-client"

interface EditProfileDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    initialData: {
        phone?: string
        cgpa?: number | string
        backlogs?: number | string
        skills?: string | string[]
        resume?: string
        department?: string
        branch?: string
        tenthMarks?: number | string
        twelfthMarks?: number | string
        graduationYear?: number | string
        rollNumber?: string
    }
    onSuccess: () => void
}

export function EditProfileDialog({ open, onOpenChange, initialData, onSuccess }: EditProfileDialogProps) {
    const { toast } = useToast()
    const [updating, setUpdating] = useState(false)

    const [formData, setFormData] = useState({
        phone: initialData.phone || "",
        cgpa: initialData.cgpa?.toString() || "",
        backlogs: initialData.backlogs?.toString() || "0",
        tenthMarks: initialData.tenthMarks?.toString() || "",
        twelfthMarks: initialData.twelfthMarks?.toString() || "",
        skills: Array.isArray(initialData.skills) ? initialData.skills.join(", ") : (initialData.skills || ""),
        resume: initialData.resume || "",
        department: initialData.department || "",
        branch: initialData.branch || "",
        graduationYear: initialData.graduationYear?.toString() || "",
        rollNumber: initialData.rollNumber || ""
    })

    const handleSubmit = async () => {
        setUpdating(true)
        try {
            const skillsArray = formData.skills.split(",").map(s => s.trim()).filter(Boolean)
            await updateStudentProfile({
                phone: formData.phone,
                cgpa: parseFloat(formData.cgpa),
                backlogs: parseInt(formData.backlogs),
                tenthMarks: parseFloat(formData.tenthMarks),
                twelfthMarks: parseFloat(formData.twelfthMarks),
                skills: skillsArray,
                resume: formData.resume,
                department: formData.department,
                branch: formData.branch,
                graduationYear: parseInt(formData.graduationYear),
                rollNumber: formData.rollNumber
            })
            toast({ title: "Success", description: "Profile updated successfully" })
            onSuccess()
            onOpenChange(false)
        } catch (error) {
            toast({ title: "Error", description: "Failed to update profile", variant: "destructive" })
        } finally {
            setUpdating(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-card border-white/10 sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>
                        Update your personal details and skills to stand out to recruiters.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="rollNumber">Roll Number</Label>
                            <Input
                                id="rollNumber"
                                value={formData.rollNumber}
                                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="e.g. 123456"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="graduationYear">Graduation Year</Label>
                            <Input
                                id="graduationYear"
                                type="number"
                                value={formData.graduationYear}
                                onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="2025"
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                            id="phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="bg-white/5 border-white/10"
                            placeholder="+91 9876543210"
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="department">Department / Branch</Label>
                        <Select
                            value={formData.department}
                            onValueChange={(value) => setFormData({ ...formData, department: value })}
                        >
                            <SelectTrigger className="bg-white/5 border-white/10">
                                <SelectValue placeholder="Select Department" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Computer Science (CSE)">Computer Science (CSE)</SelectItem>
                                <SelectItem value="Information Technology (IT)">Information Technology (IT)</SelectItem>
                                <SelectItem value="Electronics & Communication (ECE)">Electronics & Communication (ECE)</SelectItem>
                                <SelectItem value="Electrical Engineering (EE)">Electrical Engineering (EE)</SelectItem>
                                <SelectItem value="Mechanical Engineering (ME)">Mechanical Engineering (ME)</SelectItem>
                                <SelectItem value="Civil Engineering (CE)">Civil Engineering (CE)</SelectItem>
                                <SelectItem value="Chemical Engineering (CHE)">Chemical Engineering (CHE)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="branch">Specific Branch (Optional)</Label>
                        <Input
                            id="branch"
                            value={formData.branch}
                            onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                            className="bg-white/5 border-white/10"
                            placeholder="e.g. Artificial Intelligence"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="cgpa">CGPA</Label>
                            <Input
                                id="cgpa"
                                type="number"
                                step="0.01"
                                min="0"
                                max="10"
                                value={formData.cgpa}
                                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="0.00"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="backlogs">Active Backlogs</Label>
                            <Input
                                id="backlogs"
                                type="number"
                                min="0"
                                value={formData.backlogs}
                                onChange={(e) => setFormData({ ...formData, backlogs: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="0"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="tenthMarks">10th Marks (%)</Label>
                            <Input
                                id="tenthMarks"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={formData.tenthMarks}
                                onChange={(e) => setFormData({ ...formData, tenthMarks: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="0.0"
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="twelfthMarks">12th Marks (%)</Label>
                            <Input
                                id="twelfthMarks"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={formData.twelfthMarks}
                                onChange={(e) => setFormData({ ...formData, twelfthMarks: e.target.value })}
                                className="bg-white/5 border-white/10"
                                placeholder="0.0"
                            />
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="skills">Skills (comma separated)</Label>
                        <Input
                            id="skills"
                            value={formData.skills}
                            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                            className="bg-white/5 border-white/10"
                            placeholder="React, Node.js, Python..."
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="resume-full">Resume Link</Label>
                        <Input
                            id="resume-full"
                            value={formData.resume}
                            onChange={(e) => setFormData({ ...formData, resume: e.target.value })}
                            className="bg-white/5 border-white/10"
                            placeholder="https://drive.google.com/..."
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={updating}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={updating}>
                        {updating ? "Saving..." : "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
