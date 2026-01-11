import { Router } from "express"
import {
  createApplication,
  getMyApplications,
  getJobApplications,
  getRecruiterApplications,
  updateApplicationStatus,
} from "../controllers/applicationController"
import { authenticate } from "../middleware/auth"
import { authorize } from "../middleware/authorize"

const router = Router()

// Routes
router.post("/jobs/:jobId/apply", authenticate, authorize("student"), createApplication)
router.get("/my-applications", authenticate, authorize("student"), getMyApplications)
router.get("/jobs/:jobId/applications", authenticate, authorize("recruiter", "admin"), getJobApplications)
router.get("/recruiter/all", authenticate, authorize("recruiter"), getRecruiterApplications)
router.patch("/:id/status", authenticate, authorize("recruiter", "admin"), updateApplicationStatus)

export default router
