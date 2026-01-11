import dotenv from "dotenv"
import app from "./app"
import connectDB from "./config/database"

// Load environment variables
dotenv.config()

const PORT = process.env.PORT || 5000

// Connect to database
connectDB()

// Start server
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`)
})

// Handle unhandled promise rejections
process.on("unhandledRejection", (err: Error) => {
  console.error(`Unhandled Rejection: ${err.message}`)
  server.close(() => process.exit(1))
})

// Handle uncaught exceptions
process.on("uncaughtException", (err: Error) => {
  console.error(`Uncaught Exception: ${err.message}`)
  process.exit(1)
})
