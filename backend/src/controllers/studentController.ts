
import type { Request, Response, NextFunction } from "express"
import Student from "../models/Student"

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.userId
        const student = await Student.findOne({ userId })

        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student profile not found",
            })
            return
        }

        res.status(200).json({
            success: true,
            data: student,
        })
    } catch (error) {
        next(error)
    }
}

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const userId = req.user?.userId
        const { resume, skills, cgpa } = req.body

        const student = await Student.findOne({ userId })

        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student profile not found",
            })
            return
        }

        // Update fields if provided
        if (resume !== undefined) student.resume = resume
        if (skills !== undefined) student.skills = skills
        if (cgpa !== undefined) student.cgpa = cgpa
        if (req.body.phone !== undefined) student.phone = req.body.phone
        if (req.body.department !== undefined) student.department = req.body.department
        if (req.body.graduationYear !== undefined) student.graduationYear = req.body.graduationYear
        if (req.body.rollNumber !== undefined) student.rollNumber = req.body.rollNumber

        await student.save()

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: student,
        })
    } catch (error) {
        next(error)
    }
}
