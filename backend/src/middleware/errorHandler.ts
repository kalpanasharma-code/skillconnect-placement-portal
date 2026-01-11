import type { Request, Response, NextFunction } from "express"
import mongoose from "mongoose"

export interface AppError extends Error {
  statusCode?: number
  isOperational?: boolean
}

export const errorHandler = (err: AppError, _req: Request, res: Response, _next: NextFunction): void => {
  let statusCode = err.statusCode || 500
  let message = err.message || "Internal Server Error"

  // Mongoose validation error
  if (err.name === "ValidationError" && err instanceof mongoose.Error.ValidationError) {
    statusCode = 400
    const errors = Object.values(err.errors).map((e: any) => e.message)
    message = errors.join(", ")
  }

  // Mongoose duplicate key error
  if ((err as any).code === 11000) {
    statusCode = 400
    const field = Object.keys((err as any).keyPattern)[0]
    message = `${field} already exists`
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === "CastError") {
    statusCode = 400
    message = "Invalid ID format"
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401
    message = "Invalid token"
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401
    message = "Token expired"
  }

  console.error("Error:", err)

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  })
}

export const notFound = (req: Request, res: Response, _next: NextFunction): void => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  })
}
