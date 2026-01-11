import type { Request, Response, NextFunction } from "express"
import User from "../models/User"
import Student from "../models/Student"
import Recruiter from "../models/Recruiter"
import { generateToken } from "../utils/jwt"

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, name, role, ...roleSpecificData } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: "User with this email already exists",
      })
      return
    }

    // Create user
    const user = await User.create({
      email,
      password,
      name,
      role,
      status: role === "student" ? "active" : "pending", // Students auto-active, recruiters need approval
    })

    // Create role-specific profile
    if (role === "student") {
      await Student.create({
        userId: user._id,
        rollNumber: roleSpecificData.rollNumber,
        department: roleSpecificData.department,
        cgpa: roleSpecificData.cgpa,
        graduationYear: roleSpecificData.graduationYear,
        skills: roleSpecificData.skills || [],
      })
    } else if (role === "recruiter") {
      await Recruiter.create({
        userId: user._id,
        companyName: roleSpecificData.companyName,
        designation: roleSpecificData.designation,
        companyWebsite: roleSpecificData.companyWebsite,
        phone: roleSpecificData.phone,
      })
    }

    const token = generateToken(user)

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body

    // Find user with password field (normally excluded)
    const user = await User.findOne({ email }).select("+password")

    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
      return
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
      return
    }

    // Check if account is active
    if (user.status !== "active") {
      res.status(403).json({
        success: false,
        message: "Your account is pending approval or has been suspended",
      })
      return
    }

    const token = generateToken(user)

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
        token,
      },
    })
  } catch (error) {
    next(error)
  }
}

export const verifyPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { password } = req.body
    const userId = req.user?.userId

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" })
      return
    }

    const user = await User.findById(userId).select("+password")
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" })
      return
    }

    const isValid = await user.comparePassword(password)
    if (!isValid) {
      res.status(401).json({ success: false, message: "Invalid password" })
      return
    }

    res.status(200).json({ success: true, message: "Password verified" })
  } catch (error) {
    next(error)
  }
}

export const getProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.userId

    const user = await User.findById(userId)

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    let profile = null

    if (user.role === "student") {
      profile = await Student.findOne({ userId })
    } else if (user.role === "recruiter") {
      profile = await Recruiter.findOne({ userId })
    }

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
        profile,
      },
    })
  } catch (error) {
    next(error)
  }
}
