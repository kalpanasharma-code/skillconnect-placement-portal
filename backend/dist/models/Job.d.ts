import mongoose, { Document } from "mongoose";
export interface IJob extends Document {
    title: string;
    company: string;
    description: string;
    requirements: string[];
    location: string;
    salary?: {
        min: number;
        max: number;
    };
    status: "open" | "closed";
    recruiterId: mongoose.Types.ObjectId;
    deadline?: Date;
    eligibility?: {
        departments: string[];
        minCGPA: number;
        graduationYear: number[];
    };
    applicantsCount?: number;
}
declare const _default: mongoose.Model<any, {}, {}, {}, any, any>;
export default _default;
//# sourceMappingURL=Job.d.ts.map