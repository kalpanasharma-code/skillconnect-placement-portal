"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Job_1 = __importDefault(require("../models/Job"));
const Student_1 = __importDefault(require("../models/Student"));
const User_1 = __importDefault(require("../models/User"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const debugVisibility = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect";
        await mongoose_1.default.connect(MONGODB_URI);
        console.log("Connected to MongoDB");
        const user = await User_1.default.findOne({ name: { $regex: "John Doe", $options: "i" } });
        if (!user) {
            console.log("User 'John Doe' not found.");
            return;
        }
        const student = await Student_1.default.findOne({ userId: user._id });
        if (!student) {
            console.log("Student profile for 'John Doe' not found.");
            return;
        }
        console.log("Student Profile:", JSON.stringify(student, null, 2));
        const job = await Job_1.default.findOne({ title: { $regex: "software engineer", $options: "i" } });
        if (!job) {
            console.log("Job 'software engineer' not found.");
            return;
        }
        console.log("Job Details:", JSON.stringify(job, null, 2));
        const filter = { status: "open" };
        const conditions = [];
        if (student.department) {
            conditions.push({
                $or: [
                    { "eligibility.departments": student.department },
                    { "eligibility.departments": { $size: 0 } },
                    { "eligibility.departments": { $exists: false } }
                ]
            });
        }
        if (student.cgpa) {
            conditions.push({
                $or: [
                    { "eligibility.minCGPA": { $lte: student.cgpa } },
                    { "eligibility.minCGPA": { $exists: false } },
                    { "eligibility.minCGPA": 0 },
                    { "eligibility.minCGPA": null }
                ]
            });
        }
        if (student.graduationYear) {
            conditions.push({
                $or: [
                    { "eligibility.graduationYear": student.graduationYear },
                    { "eligibility.graduationYear": { $size: 0 } },
                    { "eligibility.graduationYear": { $exists: false } }
                ]
            });
        }
        if (conditions.length > 0) {
            filter.$and = conditions;
        }
        console.log("Constructed Filter:", JSON.stringify(filter, null, 2));
        const matchedJobs = await Job_1.default.find(filter);
        const isVisible = matchedJobs.some(j => j._id.toString() === job._id.toString());
        console.log(`Job Visible to Student? ${isVisible ? "YES" : "NO"}`);
        if (!isVisible) {
            console.log("MISMATCH DETAILS:");
            if (student.department && (!job.eligibility?.departments?.includes(student.department) && job.eligibility?.departments?.length > 0)) {
                console.log(`- Dept: Job requires [${job.eligibility.departments}] vs Student '${student.department}'`);
            }
            if (student.cgpa && job.eligibility?.minCGPA > student.cgpa) {
                console.log(`- CGPA: Job requires ${job.eligibility.minCGPA} vs Student ${student.cgpa}`);
            }
            if (student.graduationYear && (!job.eligibility?.graduationYear?.includes(student.graduationYear) && job.eligibility?.graduationYear?.length > 0)) {
                console.log(`- Year: Job requires [${job.eligibility.graduationYear}] vs Student ${student.graduationYear}`);
            }
        }
        else {
            console.log("Job is IS visible according to logic.");
        }
        const allJobs = await Job_1.default.find({});
        console.log("\n--- ALL JOBS ---");
        allJobs.forEach((j) => {
            console.log(`Job: ${j.title}, Deadline: ${j.deadline}, Status: ${j.status}`);
        });
        console.log("Current Time: " + new Date().toISOString());
    }
    catch (error) {
        console.error(error);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
};
debugVisibility();
//# sourceMappingURL=debug-job-visibility.js.map