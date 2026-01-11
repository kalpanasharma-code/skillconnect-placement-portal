import mongoose, { Schema, Document } from "mongoose"

export interface IAnnouncement extends Document {
    title: string
    content: string
    postedBy: mongoose.Types.ObjectId
    category: "Placement" | "Internship" | "General" | "Urgent"
    createdAt: Date
}

const AnnouncementSchema = new Schema<IAnnouncement>(
    {
        title: { type: String, required: true },
        content: { type: String, required: true },
        postedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
        category: {
            type: String,
            enum: ["Placement", "Internship", "General", "Urgent"],
            default: "General",
        },
    },
    { timestamps: true }
)

export default mongoose.models.Announcement ||
    mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema)
