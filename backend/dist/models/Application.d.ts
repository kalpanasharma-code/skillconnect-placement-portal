import mongoose, { Document } from "mongoose";
export interface IApplication extends Document {
    studentId: mongoose.Types.ObjectId;
    jobId: mongoose.Types.ObjectId;
    status: "applied" | "shortlisted" | "rejected" | "placed";
    appliedAt: Date;
    matchScore?: number;
    interviewDate?: Date;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
//# sourceMappingURL=Application.d.ts.map