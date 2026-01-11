import mongoose, { Schema, Document } from "mongoose"

export interface ISystemLog extends Document {
    action: string
    details: string
    actorName: string
    role: string
    createdAt: Date
}

const SystemLogSchema = new Schema<ISystemLog>(
    {
        action: { type: String, required: true },
        details: { type: String, required: true },
        actorName: { type: String, required: true },
        role: { type: String, required: true },
    },
    { timestamps: true }
)

export default mongoose.models.SystemLog ||
    mongoose.model<ISystemLog>("SystemLog", SystemLogSchema)
