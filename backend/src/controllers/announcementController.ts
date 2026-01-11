import type { Request, Response, NextFunction } from "express"
import Announcement from "../models/Announcement"

export const createAnnouncement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { title, content, category } = req.body
        const postedBy = req.user?.userId

        const announcement = await Announcement.create({
            title,
            content,
            category: category || "General",
            postedBy,
        })

        res.status(201).json({
            success: true,
            message: "Announcement created successfully",
            data: announcement,
        })
    } catch (err) {
        next(err)
    }
}

export const getAnnouncements = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const announcements = await Announcement.find()
            .populate("postedBy", "name")
            .sort({ createdAt: -1 })
            .limit(20)

        res.status(200).json({
            success: true,
            count: announcements.length,
            data: announcements,
        })
    } catch (err) {
        next(err)
    }
}

export const deleteAnnouncement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { id } = req.params
        const announcement = await Announcement.findByIdAndDelete(id)

        if (!announcement) {
            res.status(404).json({
                success: false,
                message: "Announcement not found",
            })
            return
        }

        res.status(200).json({
            success: true,
            message: "Announcement deleted successfully",
        })
    } catch (err) {
        next(err)
    }
}
