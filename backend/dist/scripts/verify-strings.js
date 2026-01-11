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
const verifyStrings = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect";
        await mongoose_1.default.connect(MONGODB_URI);
        const user = await User_1.default.findOne({ name: { $regex: "John Doe", $options: "i" } });
        const student = user ? await Student_1.default.findOne({ userId: user._id }) : null;
        const job = await Job_1.default.findOne({ title: { $regex: "software engineer", $options: "i" } }).sort({ createdAt: -1 });
        console.log("--- STRINGS ---");
        console.log("STUDENT BRANCH: [" + (student?.department || "N/A") + "]");
        console.log("JOB BRANCHES: [" + (job?.eligibility?.departments?.join(", ") || "N/A") + "]");
        if (student && job) {
            const studentDept = student.department;
            const jobDepts = job.eligibility?.departments || [];
            const isMatch = jobDepts.length === 0 || jobDepts.some((d) => d.toLowerCase() === studentDept.toLowerCase());
            console.log("EXACT MATCH? " + isMatch);
            const regex = /^(cse|computer science|cs|Computer Science \(CSE\))$/i;
            console.log("STUDENT MATCHES CS REGEX? " + regex.test(studentDept));
            console.log("JOB CONTAINS CS REGEX MATCH? " + jobDepts.some((d) => regex.test(d)));
        }
    }
    catch (error) {
        console.error(error);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
};
verifyStrings();
//# sourceMappingURL=verify-strings.js.map