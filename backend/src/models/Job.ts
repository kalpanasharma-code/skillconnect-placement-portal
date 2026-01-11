import mongoose, { Schema, Document } from "mongoose"

export interface IJob extends Document {
  title: string
  company: string
  description: string
  requirements: string[]
  location: string
  salary?: { min: number; max: number }
  status: "open" | "closed"
  recruiterId: mongoose.Types.ObjectId
  deadline?: Date
  eligibility?: {
    departments: string[]
    minCGPA: number
    maxBacklogs: number
    min10th?: number
    min12th?: number
    graduationYear: number[]
  }
  applicantsCount?: number
}

const JobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
    },
    salary: {
      min: { type: Number },
      max: { type: Number },
    },
    deadline: {
      type: Date,
    },
    eligibility: {
      departments: [String],
      minCGPA: Number,
      maxBacklogs: { type: Number, default: 0 },
      min10th: { type: Number, default: 0 },
      min12th: { type: Number, default: 0 },
      graduationYear: [Number],
    },

    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
    applicantsCount: {
      type: Number,
      default: 0
    },
    recruiterId: {
      type: Schema.Types.ObjectId,
      ref: "Recruiter",
      required: true,
    },
  },
  { timestamps: true }
)

export default mongoose.models.Job ||
  mongoose.model<IJob>("Job", JobSchema)

