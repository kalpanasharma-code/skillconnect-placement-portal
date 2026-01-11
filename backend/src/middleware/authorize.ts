import type { Request, Response, NextFunction } from "express"

type Role = "student" | "recruiter" | "admin"

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      })
      return
    }

    const userRole = req.user.role as Role

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(", ")}`,
      })
      return
    }

    next()
  }
}
