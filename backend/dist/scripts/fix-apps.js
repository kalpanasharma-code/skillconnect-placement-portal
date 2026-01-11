"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Application_1 = __importDefault(require("../models/Application"));
const User_1 = __importDefault(require("../models/User"));
const Student_1 = __importDefault(require("../models/Student"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const fixApps = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect";
        await mongoose_1.default.connect(MONGODB_URI);
        const user = await User_1.default.findOne({ name: { $regex: "John Doe", $options: "i" } });
        if (!user) {
            console.log("User not found");
            return;
        }
        const student = await Student_1.default.findOne({ userId: user._id });
        if (!student) {
            console.log("Student not found");
            return;
        }
        const apps = await Application_1.default.find({ studentId: student._id });
        console.log(`\n--- ALL APPLICATIONS for ${user.name} ---`);
        for (const app of apps) {
            console.log(`App ID: ${app._id}, Job ID: ${app.jobId}, Status: ${app.status}`);
            if (!app.jobId) {
                console.log(`>> Deleting corrupted application ${app._id}`);
                await Application_1.default.findByIdAndDelete(app._id);
            }
        }
        const swJobApp = apps.find(a => a.status === 'shortlisted');
        if (swJobApp) {
            console.log(`>> Deleting existing shortlisted application to allow fresh testing.`);
            await Application_1.default.findByIdAndDelete(swJobApp._id);
        }
    }
    catch (error) {
        console.error(error);
    }
    finally {
        await mongoose_1.default.disconnect();
    }
};
fixApps();
//# sourceMappingURL=fix-apps.js.map