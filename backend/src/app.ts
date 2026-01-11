import express, { type Express } from "express"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import { errorHandler, notFound } from "./middleware/errorHandler"
import rateLimit from "express-rate-limit"
import authRoutes from "./routes/authRoutes"
import jobRoutes from "./routes/jobRoutes"
import applicationRoutes from "./routes/applicationRoutes"
import adminRoutes from "./routes/adminRoutes"
import studentRoutes from "./routes/studentRoutes"
import announcementRoutes from "./routes/announcementRoutes"

const app: Express = express()

// Trust proxy if in production (Vercel, Heroku, etc.)
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1)
}

// Rate Limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs (Increased for dev)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes",
  },
})

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 100, // Limit each IP to 100 login/register attempts per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts, please try again after an hour",
  },
})

// Security middleware
app.use(helmet())
app.use(
  cors({
    origin: "*"
  }),
)
app.use(globalLimiter) // Apply global rate limit to all requests

// Body parsing middleware
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Logging middleware
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"))
}

// API routes
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "SkillConnect API is running",
    timestamp: new Date().toISOString(),
  })
})

app.use("/api/auth", authLimiter, authRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/applications", applicationRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/student", studentRoutes)
app.use("/api/announcements", announcementRoutes)

// Error handling
app.use(notFound)
app.use(errorHandler)

export default app
