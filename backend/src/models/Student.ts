import mongoose, { Schema } from "mongoose"

const StudentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  rollNumber: String,
  department: String,
  branch: String,
  cgpa: Number,
  backlogs: { type: Number, default: 0 },
  tenthMarks: Number,
  twelfthMarks: Number,
  graduationYear: Number,
  skills: [String],
  resume: String,
  phone: String,
})

export default mongoose.models.Student ||
  mongoose.model("Student", StudentSchema)

