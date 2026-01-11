import type { Request, Response, NextFunction } from "express"
import Application from "../models/Application"
import Job from "../models/Job"
import Student from "../models/Student"
import Recruiter from "../models/Recruiter"

export const createApplication = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { jobId } = req.params
    const { coverLetter } = req.body
    const userId = req.user?.userId

    // Find student profile
    const student = await Student.findOne({ userId })

    if (!student) {
      res.status(404).json({
        success: false,
        message: "Student profile not found",
      })
      return
    }

    // Find job
    const job = await Job.findById(jobId)

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    if (job.status !== "open") {
      res.status(400).json({
        success: false,
        message: "This job is no longer accepting applications",
      })
      return
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      jobId,
      studentId: student._id,
    })

    if (existingApplication) {
      res.status(400).json({
        success: false,
        message: "You have already applied to this job",
      })
      return
    }

    // Check eligibility
    if (job.eligibility.departments && job.eligibility.departments.length > 0) {
      const studentDept = student.department || ""
      let isEligibleDept = job.eligibility.departments.some((d: string) => d.toLowerCase() === studentDept.toLowerCase())

      // Also check normalized names for CS/CSE
      if (!isEligibleDept && (studentDept.toLowerCase().includes('computer science') || studentDept.toLowerCase().includes('cse'))) {
        const csRegex = /^(cse|computer science|cs|Computer Science \(CSE\))$/i
        isEligibleDept = job.eligibility.departments.some((d: string) => csRegex.test(d))
      }

      if (!isEligibleDept) {
        res.status(403).json({
          success: false,
          message: "You are not eligible for this job (department mismatch)",
        })
        return
      }
    }

    if (job.eligibility.minCGPA && student.cgpa < job.eligibility.minCGPA) {
      res.status(403).json({
        success: false,
        message: `Min CGPA required: ${job.eligibility.minCGPA}. Your CGPA: ${student.cgpa}`,
      });
      return;
    }

    if (job.eligibility.min10th && (student.tenthMarks || 0) < job.eligibility.min10th) {
      res.status(403).json({
        success: false,
        message: `Minimum 10th Marks required: ${job.eligibility.min10th}%. Your Marks: ${student.tenthMarks || 0}%`,
      });
      return;
    }

    if (job.eligibility.min12th && (student.twelfthMarks || 0) < job.eligibility.min12th) {
      res.status(403).json({
        success: false,
        message: `Minimum 12th Marks required: ${job.eligibility.min12th}%. Your Marks: ${student.twelfthMarks || 0}%`,
      });
      return;
    }

    if (job.eligibility.maxBacklogs !== undefined && (student.backlogs || 0) > job.eligibility.maxBacklogs) {
      res.status(403).json({
        success: false,
        message: `Maximum active backlogs allowed: ${job.eligibility.maxBacklogs}`,
      })
      return
    }

    if (job.eligibility.graduationYear && job.eligibility.graduationYear.length > 0) {
      if (!job.eligibility.graduationYear.includes(student.graduationYear)) {
        res.status(403).json({
          success: false,
          message: "You are not eligible for this job (graduation year mismatch)",
        })
        return
      }
    }

    // Create application with match score based on skills
    const matchScore = calculateMatchScore(student.skills, job.requirements)

    const application = await Application.create({
      jobId,
      studentId: student._id,
      coverLetter,
      matchScore,
    })

    // Increment applicants count
    await Job.findByIdAndUpdate(jobId, {
      $inc: { applicantsCount: 1 },
    })

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    })
  } catch (error) {
    next(error)
  }
}

export const getMyApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

    const applications = await Application.find({ studentId: student._id })
      .populate({
        path: "jobId",
        select: "title company location type salary deadline status",
      })
      .sort({ appliedAt: -1 })

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    })
  } catch (error) {
    next(error)
  }
}

export const getRecruiterApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId
    const recruiter = await Recruiter.findOne({ userId })

    if (!recruiter) {
      res.status(404).json({
        success: false,
        message: "Recruiter profile not found",
      })
      return
    }

    // Find all jobs by this recruiter
    const jobs = await Job.find({ recruiterId: recruiter._id })
    const jobIds = jobs.map(j => j._id)

    const applications = await Application.find({ jobId: { $in: jobIds } })
      .populate({
        path: "studentId",
        populate: { path: "userId", select: "name email" }
      })
      .populate("jobId", "title company")
      .sort({ appliedAt: -1 })

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    })
  } catch (error) {
    next(error)
  }
}


export const getJobApplications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { jobId } = req.params
    const userId = req.user?.userId

    const job = await Job.findById(jobId)

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    // Check if recruiter owns this job or user is admin
    if (req.user?.role === "recruiter") {
      const recruiter = await Recruiter.findOne({ userId })
      if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
        res.status(403).json({
          success: false,
          message: "You are not authorized to view applications for this job",
        })
        return
      }
    }

    const applications = await Application.find({ jobId })
      .populate({
        path: "studentId",
        populate: {
          path: "userId",
          select: "name email",
        },
      })
      .sort({ matchScore: -1, appliedAt: -1 })

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    })
  } catch (error) {
    next(error)
  }
}

export const updateApplicationStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params
    const { status, interviewDate, feedback } = req.body
    const userId = req.user?.userId

    const application = await Application.findById(id).populate("jobId")

    if (!application) {
      res.status(404).json({
        success: false,
        message: "Application not found",
      })
      return
    }

    // Check authorization
    if (req.user?.role === "recruiter") {
      const recruiter = await Recruiter.findOne({ userId })
      const job = application.jobId as any

      if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
        res.status(403).json({
          success: false,
          message: "You are not authorized to update this application",
        })
        return
      }
    }

    application.status = status || application.status
    application.interviewDate = interviewDate || application.interviewDate
    application.feedback = feedback || application.feedback

    await application.save()

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application,
    })
  } catch (error) {
    next(error)
  }
}

// Helper function to calculate match score
function calculateMatchScore(studentSkills: string[], jobRequirements: string[]): number {
  if (!jobRequirements || jobRequirements.length === 0) return 75 // Default score if no requirements
  if (!studentSkills || studentSkills.length === 0) return 0

  const matchedRequirements = jobRequirements.filter((req) =>
    studentSkills.some((skill) =>
      req.toLowerCase().trim().includes(skill.toLowerCase().trim()) ||
      skill.toLowerCase().trim().includes(req.toLowerCase().trim())
    ),
  )

  const score = Math.round((matchedRequirements.length / jobRequirements.length) * 100)
  return Math.min(score, 100)
}
