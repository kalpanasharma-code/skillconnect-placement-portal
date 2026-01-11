import { Router } from "express"
import { getAllUsers, updateUserStatus, getDashboardStats, getAnalyticsTrends, deleteUser, updateUser, createUser, bulkCreateStudents, getSystemLogs } from "../controllers/adminController"
import { authenticate } from "../middleware/auth"
import { authorize } from "../middleware/authorize"

const router = Router()

// Routes - All admin only
router.get("/users", authenticate, authorize("admin"), getAllUsers)
router.patch("/users/:id/status", authenticate, authorize("admin"), updateUserStatus)
router.get("/dashboard/stats", authenticate, authorize("admin"), getDashboardStats)
router.get("/analytics/trends", authenticate, authorize("admin"), getAnalyticsTrends)
router.delete("/users/:id", authenticate, authorize("admin"), deleteUser)
router.put("/users/:id", authenticate, authorize("admin"), updateUser)
router.post("/users", authenticate, authorize("admin"), createUser)
router.post("/users/bulk", authenticate, authorize("admin"), bulkCreateStudents)
router.get("/logs", authenticate, authorize("admin"), getSystemLogs)



export default router
