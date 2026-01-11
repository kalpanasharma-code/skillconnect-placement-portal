
import { Router } from "express"
import { getProfile, updateProfile } from "../controllers/studentController"
import { authenticate } from "../middleware/auth"
import { authorize } from "../middleware/authorize"

const router = Router()

router.get("/profile", authenticate, authorize("student"), getProfile)
router.put("/profile", authenticate, authorize("student"), updateProfile)

export default router
