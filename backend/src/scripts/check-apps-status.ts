
import mongoose from "mongoose"
import Application from "../models/Application"
import User from "../models/User"
import Student from "../models/Student"
import dotenv from "dotenv"

dotenv.config()

const checkApps = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect"
        await mongoose.connect(MONGODB_URI)

        const user: any = await User.findOne({ name: { $regex: "John Doe", $options: "i" } })
        if (!user) {
            console.log("User not found")
            return
        }

        const student: any = await Student.findOne({ userId: user._id })
        if (!student) {
            console.log("Student not found")
            return
        }

        const apps = await Application.find({ studentId: student._id }).populate("jobId", "title company")
        console.log(`--- Applications for ${user.name} ---`)
        apps.forEach((app: any) => {
            console.log(`Job: ${app.jobId?.title || "N/A"} (${app.jobId?.company || "N/A"}), Status: ${app.status}`)
        })

        const isPlaced = apps.some((app: any) => app.status === "placed")
        console.log(`\nIS PLACED GLOBALLY? ${isPlaced}`)

    } catch (error) {
        console.error(error)
    } finally {
        await mongoose.disconnect()
    }
}

checkApps()
