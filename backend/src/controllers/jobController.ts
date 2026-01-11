import type { Request, Response, NextFunction } from "express"
import Job from "../models/Job"
import Recruiter from "../models/Recruiter"
import Student from "../models/Student"
import Application from "../models/Application"
import { logActivity } from "../utils/logger"

export const createJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId

    // Find recruiter profile
    const recruiter = await Recruiter.findOne({ userId })

    if (!recruiter) {
      res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      })
      return
    }

    if (recruiter.verificationStatus !== "verified") {
      res.status(403).json({
        success: false,
        message: "Your recruiter account must be verified to post jobs",
      })
      return
    }

    const job = await Job.create({
      ...req.body,
      company: recruiter.companyName, // Ensure company name matches recruiter
      recruiterId: recruiter._id,
    })

    // Increment jobs posted count
    await Recruiter.findByIdAndUpdate(recruiter._id, {
      $inc: { jobsPosted: 1 },
    })

    await logActivity(
      "Job Posted",
      `Recruiter ${recruiter.companyName} posted new job: ${job.title}`,
      recruiter.companyName,
      "recruiter"
    )

    res.status(201).json({
      success: true,
      message: "Job posted successfully",
      data: job,
    })
  } catch (error) {
    next(error)
  }
}

export const getAllJobs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, type, search } = req.query
    const userId = req.user?.userId
    const userRole = req.user?.role

    const filter: any = {}

    // Filter by status
    if (status) {
      filter.status = status
    } else {
      filter.status = "open" // Default to open jobs only
    }

    // Filter by type
    if (type) {
      filter.type = type
    }

    // Search in title, company, or description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ]
    }

    // If recruiter, show only their jobs
    if (userRole === "recruiter") {
      const recruiter = await Recruiter.findOne({ userId })
      if (recruiter) {
        filter.recruiterId = recruiter._id
      }
    }

    // Eligibility filtering for students

    // Re-constructing the query to handle multiple relaxed conditions
    const student = await Student.findOne({ userId })
    if (student) {
      const conditions = []

      if (student.department) {
        // Since we now use standardized dropdowns, we can use exact matching (case-insensitive)
        // We also allow for partial matches to handle legacy data if any
        const departmentQuery = {
          $or: [
            { "eligibility.departments": { $regex: `^${student.department.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
            { "eligibility.departments": { $size: 0 } },
            { "eligibility.departments": { $exists: false } }
          ]
        }

        // Special case: if student is "Computer Science (CSE)", also match "CSE" or "Computer Science" for old jobs
        if (student.department.toLowerCase().includes('computer science') || student.department.toLowerCase().includes('cse')) {
          (departmentQuery.$or[0] as any)["eligibility.departments"] = { $regex: /^(cse|computer science|cs|Computer Science \(CSE\))$/i };
        }

        conditions.push(departmentQuery)
      }

      if (student.cgpa) {
        conditions.push({
          $or: [
            { "eligibility.minCGPA": { $lte: student.cgpa } },
            { "eligibility.minCGPA": { $exists: false } },
            { "eligibility.minCGPA": 0 },
            { "eligibility.minCGPA": null }
          ]
        })
      }

      if (student.graduationYear) {
        conditions.push({
          $or: [
            { "eligibility.graduationYear": student.graduationYear },
            { "eligibility.graduationYear": { $size: 0 } },
            { "eligibility.graduationYear": { $exists: false } }
          ]
        })
      }

      if (conditions.length > 0) {
        filter.$and = conditions
      }
    }

    const jobs = await Job.find(filter).populate("recruiterId", "companyName designation").sort({ createdAt: -1 }).lean()

    // If recruiter, fetch real counts for each job
    let data = jobs
    if (userRole === "recruiter") {
      data = await Promise.all(jobs.map(async (job: any) => {
        const counts = await Application.aggregate([
          { $match: { jobId: job._id } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              shortlisted: { $sum: { $cond: [{ $eq: ["$status", "shortlisted"] }, 1, 0] } },
              placed: { $sum: { $cond: [{ $eq: ["$status", "placed"] }, 1, 0] } }
            }
          }
        ])

        return {
          ...job,
          applicantsCount: counts[0]?.total || 0,
          shortlistedCount: counts[0]?.shortlisted || 0,
          placedCount: counts[0]?.placed || 0
        }
      }))
    }

    res.status(200).json({
      success: true,
      count: data.length,
      data: data,
    })
  } catch (error) {
    next(error)
  }
}

export const getJobById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params

    const job = await Job.findById(id).populate("recruiterId", "companyName designation companyWebsite")

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    res.status(200).json({
      success: true,
      data: job,
    })
  } catch (error) {
    next(error)
  }
}

export const updateJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params
    const userId = req.user?.userId

    const job = await Job.findById(id)

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    // Check if recruiter owns this job
    const recruiter = await Recruiter.findOne({ userId })
    if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
      res.status(403).json({
        success: false,
        message: "You are not authorized to update this job",
      })
      return
    }

    const updatedJob = await Job.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    })

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: updatedJob,
    })
  } catch (error) {
    next(error)
  }
}

export const deleteJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params
    const userId = req.user?.userId

    const job = await Job.findById(id)

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    // Check if recruiter owns this job or user is admin
    if (req.user?.role !== "admin") {
      const recruiter = await Recruiter.findOne({ userId })
      if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
        res.status(403).json({
          success: false,
          message: "You are not authorized to delete this job",
        })
        return
      }
    }

    await Job.findByIdAndDelete(id)

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}

export const getRecruiterStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId
    const recruiter = await Recruiter.findOne({ userId })
    if (!recruiter) {
      res.status(404).json({ success: false, message: "Recruiter not found" })
      return
    }

    const jobs = await Job.find({ recruiterId: recruiter._id })
    const jobIds = jobs.map(j => j._id)

    const totalApplicants = await Application.countDocuments({ jobId: { $in: jobIds } })
    const activePostings = jobs.filter(j => j.status === 'open').length
    const pendingReviews = await Application.countDocuments({ jobId: { $in: jobIds }, status: 'applied' })

    const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(); endOfToday.setHours(23, 59, 59, 999);
    const interviewsToday = await Application.countDocuments({
      jobId: { $in: jobIds },
      interviewDate: { $gte: startOfToday, $lte: endOfToday }
    })

    // Fetch recent applicants (limited to 5)
    const recentApplications = await Application.find({ jobId: { $in: jobIds } })
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email' }
      })
      .populate('jobId', 'title')
      .sort({ appliedAt: -1 })
      .limit(5)

    res.status(200).json({
      success: true,
      data: {
        activePostings,
        totalApplicants,
        interviewsToday,
        pendingReviews,
        recentApplications
      }
    })
  } catch (error) {
    next(error)
  }
}
