import { Router } from "express"
import { body } from "express-validator"
import { register, login, getProfile, verifyPassword } from "../controllers/authController"
import { authenticate } from "../middleware/auth"
import { validate } from "../middleware/validation"

const router = Router()

// Validation rules
const registerValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  body("name").notEmpty().withMessage("Name is required"),
  body("role").isIn(["student", "recruiter", "admin"]).withMessage("Invalid role"),
]

const loginValidation = [
  body("email").isEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
]

// Routes
router.post("/register", validate(registerValidation), register)
router.post("/login", validate(loginValidation), login)
router.post("/verify-password", authenticate, verifyPassword)
router.get("/profile", authenticate, getProfile)

export default router
