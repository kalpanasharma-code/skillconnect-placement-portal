
import mongoose from "mongoose"
import Recruiter from "../models/Recruiter"
import dotenv from "dotenv"

dotenv.config()

const verifyRecruiters = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect"
        await mongoose.connect(MONGODB_URI)
        console.log("Connected to MongoDB")

        const result = await Recruiter.updateMany(
            {},
            { $set: { verificationStatus: "verified" } }
        )

        console.log(`Updated ${result.modifiedCount} recruiters to verified status.`)
        console.log(`Matched ${result.matchedCount} recruiters.`)

    } catch (error) {
        console.error("Error verifying recruiters:", error)
    } finally {
        await mongoose.disconnect()
        console.log("Disconnected")
    }
}

verifyRecruiters()
