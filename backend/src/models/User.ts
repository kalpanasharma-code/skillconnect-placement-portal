import mongoose, { Schema, Document } from "mongoose"
import bcrypt from "bcryptjs"

export interface IUser extends Document {
  name: string
  email: string
  password: string
  role: string
  status: string
  comparePassword(password: string): Promise<boolean>
}

const UserSchema = new Schema<IUser>({
  name: String,
  email: { type: String, unique: true },
  password: { type: String, select: false },
  role: String,
  status: String,
})

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()
  this.password = await bcrypt.hash(this.password, 10)
  next()
})

UserSchema.methods.comparePassword = function (password: string) {
  return bcrypt.compare(password, this.password)
}

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema)

