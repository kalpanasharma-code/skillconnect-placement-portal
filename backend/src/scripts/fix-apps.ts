
import mongoose from "mongoose"
import Application from "../models/Application"
import User from "../models/User"
import Student from "../models/Student"
import dotenv from "dotenv"

dotenv.config()

const fixApps = async () => {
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

        const apps = await Application.find({ studentId: student._id })
        console.log(`\n--- ALL APPLICATIONS for ${user.name} ---`)
        for (const app of apps) {
            console.log(`App ID: ${app._id}, Job ID: ${app.jobId}, Status: ${app.status}`)

            // If Job ID is null or status is 'placed' but user wants it cleared to test fresh...
            // Actually, let's just delete applications where Job ID is missing/null as they are corrupted
            if (!app.jobId) {
                console.log(`>> Deleting corrupted application ${app._id}`)
                await Application.findByIdAndDelete(app._id)
            }
        }

        // Also, if the user says they haven't applied to "Software Engineer" (the one we saw), let's clear it too
        // so they can actually apply and test.
        const swJobApp = apps.find(a => a.status === 'shortlisted')
        if (swJobApp) {
            console.log(`>> Deleting existing shortlisted application to allow fresh testing.`)
            await Application.findByIdAndDelete(swJobApp._id)
        }

    } catch (error) {
        console.error(error)
    } finally {
        await mongoose.disconnect()
    }
}

fixApps()
