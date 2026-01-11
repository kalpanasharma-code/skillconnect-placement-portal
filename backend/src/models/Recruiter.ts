import mongoose, { Schema } from "mongoose"

const RecruiterSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  companyName: String,
  designation: String,
  companyWebsite: String,
  phone: String,
  verificationStatus: {
    type: String,
    enum: ["pending", "verified", "rejected"],
    default: "pending"
  },
  jobsPosted: {
    type: Number,
    default: 0
  }
})

export default mongoose.models.Recruiter ||
  mongoose.model("Recruiter", RecruiterSchema)

