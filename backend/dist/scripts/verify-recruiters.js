"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Recruiter_1 = __importDefault(require("../models/Recruiter"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const verifyRecruiters = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/skillconnect";
        await mongoose_1.default.connect(MONGODB_URI);
        console.log("Connected to MongoDB");
        const result = await Recruiter_1.default.updateMany({}, { $set: { verificationStatus: "verified" } });
        console.log(`Updated ${result.modifiedCount} recruiters to verified status.`);
        console.log(`Matched ${result.matchedCount} recruiters.`);
    }
    catch (error) {
        console.error("Error verifying recruiters:", error);
    }
    finally {
        await mongoose_1.default.disconnect();
        console.log("Disconnected");
    }
};
verifyRecruiters();
//# sourceMappingURL=verify-recruiters.js.map