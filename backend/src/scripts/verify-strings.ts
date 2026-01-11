
import mongoose from "mongoose"
import Job from "../models/Job"
import Student from "../models/Student"
import User from "../models/User"
import dotenv from "dotenv"

dotenv.config()

const verifyStrings = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect"
        await mongoose.connect(MONGODB_URI)

        const user: any = await User.findOne({ name: { $regex: "John Doe", $options: "i" } })
        const student: any = user ? await Student.findOne({ userId: user._id }) : null

        // Get the most recent job
        const job: any = await Job.findOne({ title: { $regex: "software engineer", $options: "i" } }).sort({ createdAt: -1 })

        console.log("--- STRINGS ---")
        console.log("STUDENT BRANCH: [" + (student?.department || "N/A") + "]")
        console.log("JOB BRANCHES: [" + (job?.eligibility?.departments?.join(", ") || "N/A") + "]")

        if (student && job) {
            const studentDept = student.department;
            const jobDepts = job.eligibility?.departments || [];

            // Exact case-insensitive match check
            const isMatch = jobDepts.length === 0 || jobDepts.some((d: any) => d.toLowerCase() === studentDept.toLowerCase());
            console.log("EXACT MATCH? " + isMatch);

            // Regex check (simplified like in controller)
            const regex = /^(cse|computer science|cs|Computer Science \(CSE\))$/i;
            console.log("STUDENT MATCHES CS REGEX? " + regex.test(studentDept));
            console.log("JOB CONTAINS CS REGEX MATCH? " + jobDepts.some((d: any) => regex.test(d)));
        }

    } catch (error) {
        console.error(error)
    } finally {
        await mongoose.disconnect()
    }
}

verifyStrings()
