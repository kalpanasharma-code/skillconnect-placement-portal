import type { Request, Response, NextFunction } from "express"
import User from "../models/User"
import Student from "../models/Student"
import Recruiter from "../models/Recruiter"
import Job from "../models/Job"
import Application from "../models/Application"
import SystemLog from "../models/SystemLog"
import { logActivity } from "../utils/logger"


export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role } = req.body

    if (!name || !email || !password || !role) {
      res.status(400).json({
        success: false,
        message: "All fields are required"
      })
      return
    }

    const existingUser = await User.findOne({ email })
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: "User already exists"
      })
      return
    }

    const user = await User.create({
      name,
      email,
      password, // User model handles hashing via pre-save hook!
      role,
      status: role === "recruiter" ? "pending" : "active"
    })

    await logActivity(
      "User Created",
      `Admin created ${role} user: ${name} (${email})`,
      "Admin", // Can't easily get Admin ID from req here unless we change auth middleware to attach full user object or rely on client.
      // Actually req.user is added by auth middleware.
      "admin"
    )

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user
    })
  } catch (err) {
    next(err)
  }
}


export const getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { role, status } = req.query

    const filter: any = {}

    if (role) {
      filter.role = role
    }

    if (status) {
      filter.status = status
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    })
  } catch (error) {
    next(error)
  }
}

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params
    const { status } = req.body

    const user = await User.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).select("-password")

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    // If approving a recruiter, update their verification status
    if (user.role === "recruiter" && status === "active") {
      await Recruiter.findOneAndUpdate({ userId: user._id }, { verificationStatus: "verified" })
    }

    res.status(200).json({
      success: true,
      message: "User status updated successfully",
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export const getDashboardStats = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const totalStudents = await Student.countDocuments()
    const totalRecruiters = await Recruiter.countDocuments()
    const totalJobs = await Job.countDocuments()
    const activeJobs = await Job.countDocuments({ status: "open" })
    const totalApplications = await Application.countDocuments()
    const pendingApprovals = await User.countDocuments({ status: "pending" })

    const recentApplications = await Application.find()
      .populate({
        path: "studentId",
        populate: {
          path: "userId",
          select: "name email",
        },
      })
      .populate("jobId", "title company")
      .sort({ appliedAt: -1 })
      .limit(10)

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalStudents,
          totalRecruiters,
          totalJobs,
          activeJobs,
          totalApplications,
          pendingApprovals,
        },
        recentApplications,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const getAnalyticsTrends = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { timeRange, department } = req.query

    // Calculate start date based on timeRange (default 6 months)
    const months = timeRange ? parseInt(timeRange as string) : 12
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months)

    // 1. Skill Distribution (Based on Job Requirements - Demand)
    const skillMatch: any = {}
    if (department && department !== "all") {
      skillMatch["eligibility.departments"] = department
    }

    const skillDistribution = await Job.aggregate([
      { $match: skillMatch },
      { $unwind: "$requirements" },
      {
        $project: {
          skill: { $toLower: { $trim: { input: "$requirements" } } }
        }
      },
      {
        $group: {
          _id: "$skill",
          value: { $sum: 1 },
        },
      },
      { $project: { name: "$_id", value: 1, _id: 0 } },
      { $sort: { value: -1 } },
      { $limit: 8 },
    ])

    // If no jobs data, fallback to student skills just to show something
    if (skillDistribution.length === 0) {
      const studentSkillDistribution = await Student.aggregate([
        { $unwind: "$skills" },
        { $group: { _id: { $toLower: { $trim: { input: "$skills" } } }, value: { $sum: 1 } } },
        { $project: { name: "$_id", value: 1, _id: 0 } },
        { $sort: { value: -1 } },
        { $limit: 8 }
      ])
      skillDistribution.push(...studentSkillDistribution)
    }

    // 2. Placement Trends
    const applicationPipeline: any[] = [
      {
        $lookup: {
          from: "students",
          localField: "studentId",
          foreignField: "_id",
          as: "student"
        }
      },
      { $unwind: "$student" }
    ]

    const matchStage: any = {
      appliedAt: { $gte: startDate }
    }

    if (department && department !== "all") {
      matchStage["student.department"] = department
    }

    applicationPipeline.push({ $match: matchStage })

    applicationPipeline.push(
      {
        $group: {
          _id: {
            year: { $year: "$appliedAt" },
            month: { $month: "$appliedAt" },
          },
          total: { $sum: 1 },
          accepted: {
            $sum: {
              $cond: [{ $in: ["$status", ["placed", "hired", "shortlisted"]] }, 1, 0],
            },
          },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      }
    )

    const monthlyStats = await Application.aggregate(applicationPipeline)

    const placementTrends = monthlyStats.map((stat) => {
      const date = new Date(stat._id.year, stat._id.month - 1)
      const monthName = date.toLocaleString("default", { month: "short" })
      const rate = stat.total > 0 ? Math.round((stat.accepted / stat.total) * 100) : 0
      return {
        name: monthName,
        rate: rate,
        total: stat.total,
        accepted: stat.accepted
      }
    })

    // Fail-safe: If no trends data, generate last 6 months with 0
    if (placementTrends.length === 0) {
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        placementTrends.push({
          name: d.toLocaleString("default", { month: "short" }),
          rate: 0,
          total: 0,
          accepted: 0
        })
      }
    }

    res.status(200).json({
      success: true,
      data: {
        skillDistribution: skillDistribution.length > 0 ? skillDistribution : [{ name: "No data", value: 1 }],
        placementTrends,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params

    console.log(`[DELETE] Request to delete user: ${id}`)

    const userToDelete = await User.findById(id)
    if (!userToDelete) {
      console.log(`[DELETE] User not found: ${id}`)
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    // Check if trying to delete the last admin
    if (userToDelete.role === "admin") {
      const adminCount = await User.countDocuments({ role: "admin" })
      if (adminCount <= 1) {
        res.status(400).json({
          success: false,
          message: "Cannot delete the last admin account",
        })
        return
      }
    }

    await User.findByIdAndDelete(id)
    console.log(`[DELETE] User deleted: ${id}`)

    // Cleanup related profiles based on role
    if (userToDelete.role === "student") {
      await Student.findOneAndDelete({ userId: id })
    } else if (userToDelete.role === "recruiter") {
      await Recruiter.findOneAndDelete({ userId: id })
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params
    const { name, email, role } = req.body

    // Build update object
    const updateData: any = {}
    if (name) updateData.name = name
    if (email) updateData.email = email
    if (role) updateData.role = role

    const user = await User.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).select("-password")

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    })
  } catch (error) {
    next(error)
  }
}

export const bulkCreateStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { students } = req.body

    if (!Array.isArray(students)) {
      res.status(400).json({ success: false, message: "Invalid input format. Expected an array of students." })
      return
    }

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    }

    for (const studentData of students) {
      try {
        const { name, email, password, rollNumber, department, branch, cgpa, graduationYear } = studentData

        // Check if user exists
        const existingUser = await User.findOne({ email })
        if (existingUser) {
          results.failed++
          results.errors.push(`User with email ${email} already exists`)
          continue
        }

        // Create User
        const user = await User.create({
          name,
          email,
          password: password || "student123", // Default password if not provided
          role: "student",
          status: "active"
        })

        // Create Student Profile
        await Student.create({
          userId: user._id,
          rollNumber,
          department,
          branch,
          cgpa,
          graduationYear,
          backlogs: 0
        })

        results.success++
      } catch (err: any) {
        results.failed++
        results.errors.push(`Error creating student ${studentData.email}: ${err.message}`)
      }
    }

    res.status(200).json({
      success: true,
      message: `Bulk creation complete. ${results.success} succeeded, ${results.failed} failed.`,
      data: results
    })
  } catch (err) {
    next(err)
  }
}

export const getSystemLogs = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const logs = await SystemLog.find().sort({ createdAt: -1 }).limit(20)

    res.status(200).json({
      success: true,
      data: logs
    })
  } catch (error) {
    next(error)
  }
}

