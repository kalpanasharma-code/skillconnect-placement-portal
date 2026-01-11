import type { Request, Response, NextFunction } from "express"
import { verifyToken } from "../utils/jwt"
import User from "../models/User"

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string
        email: string
        role: string
      }
    }
  }
}

export const authenticate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization
    console.log("Auth Header:", authHeader)

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "No token provided. Please authenticate.",
      })
      return
    }

    const token = authHeader.substring(7) // Remove 'Bearer ' prefix
    console.log("Extracted Token:", token)

    // Verify token
    const decoded = verifyToken(token)

    // Check if user still exists
    const user = await User.findById(decoded.userId)

    if (!user) {
      res.status(401).json({
        success: false,
        message: "User no longer exists.",
      })
      return
    }

    if (user.status !== "active") {
      res.status(403).json({
        success: false,
        message: "Your account is not active. Please contact admin.",
      })
      return
    }

    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
    }

    next()
  } catch (error) {
    console.error("Auth Middleware Error:", error)
    res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please login again.",
      debug: (error as Error).message
    })
  }
}
