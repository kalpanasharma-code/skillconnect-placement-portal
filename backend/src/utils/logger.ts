import SystemLog from "../models/SystemLog"

export const logActivity = async (action: string, details: string, actorName: string, role: string) => {
    try {
        await SystemLog.create({
            action,
            details,
            actorName,
            role
        })
    } catch (err) {
        console.error("Failed to save system log:", err)
        // Don't throw error to avoid blocking the main request
    }
}
