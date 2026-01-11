import { Router } from "express"
import { body } from "express-validator"
import { createJob, getAllJobs, getJobById, updateJob, deleteJob, getRecruiterStats } from "../controllers/jobController"
import { authenticate } from "../middleware/auth"
import { authorize } from "../middleware/authorize"
import { validate } from "../middleware/validation"

const router = Router()

// Validation rules
const jobValidation = [
  body("title").notEmpty().withMessage("Job title is required"),
  // Company is fetched from recruiter profile in controller
  body("description").notEmpty().withMessage("Job description is required"),
  body("salary.min").isNumeric().withMessage("Minimum salary must be a number"),
  body("salary.max").isNumeric().withMessage("Maximum salary must be a number"),
  body("location").notEmpty().withMessage("Location is required"),
  body("type").isIn(["full-time", "part-time", "internship", "contract"]).withMessage("Invalid job type"),
  body("deadline").isISO8601().withMessage("Deadline must be a valid date"),
]

// Routes
router.post("/", authenticate, authorize("recruiter", "admin"), validate(jobValidation), createJob)
router.get("/", authenticate, getAllJobs)
router.get("/stats", authenticate, authorize("recruiter"), getRecruiterStats)
router.get("/:id", authenticate, getJobById)
router.put("/:id", authenticate, authorize("recruiter", "admin"), updateJob)
router.delete("/:id", authenticate, authorize("recruiter", "admin"), deleteJob)

export default router
