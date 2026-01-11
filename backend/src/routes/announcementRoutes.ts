import express from "express"
import { authenticate } from "../middleware/auth"
import { authorize } from "../middleware/authorize"
import {
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement,
} from "../controllers/announcementController"

const router = express.Router()

// Publicly readable for authenticated users
router.get("/", authenticate, getAnnouncements)

// Admin only actions
router.post("/", authenticate, authorize("admin"), createAnnouncement)
router.delete("/:id", authenticate, authorize("admin"), deleteAnnouncement)

export default router
