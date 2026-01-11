import mongoose, { Schema, Document } from "mongoose"

export interface IApplication extends Document {
  studentId: mongoose.Types.ObjectId
  jobId: mongoose.Types.ObjectId
  status: "applied" | "shortlisted" | "rejected" | "placed"
  appliedAt: Date
  matchScore?: number
  interviewDate?: Date
}

const ApplicationSchema = new Schema<IApplication>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    status: {
      type: String,
      enum: ["applied", "shortlisted", "rejected", "placed"],
      default: "applied",
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
    matchScore: {
      type: Number,
      default: 0,
    },
    interviewDate: {
      type: Date,
    },
  },
  { timestamps: true }
)

export default mongoose.models.Application ||
  mongoose.model<IApplication>("Application", ApplicationSchema)

