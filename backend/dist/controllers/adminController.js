"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateUser = exports.deleteUser = exports.getAnalyticsTrends = exports.getDashboardStats = exports.updateUserStatus = exports.getAllUsers = void 0;
const User_1 = __importDefault(require("../models/User"));
const Student_1 = __importDefault(require("../models/Student"));
const Recruiter_1 = __importDefault(require("../models/Recruiter"));
const Job_1 = __importDefault(require("../models/Job"));
const Application_1 = __importDefault(require("../models/Application"));
const getAllUsers = async (req, res, next) => {
    try {
        const { role, status } = req.query;
        const filter = {};
        if (role) {
            filter.role = role;
        }
        if (status) {
            filter.status = status;
        }
        const users = await User_1.default.find(filter).select("-password").sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: users.length,
            data: users,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        const user = await User_1.default.findByIdAndUpdate(id, { status }, { new: true, runValidators: true }).select("-password");
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        if (user.role === "recruiter" && status === "active") {
            await Recruiter_1.default.findOneAndUpdate({ userId: user._id }, { verificationStatus: "verified" });
        }
        res.status(200).json({
            success: true,
            message: "User status updated successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUserStatus = updateUserStatus;
const getDashboardStats = async (_req, res, next) => {
    try {
        const totalStudents = await Student_1.default.countDocuments();
        const totalRecruiters = await Recruiter_1.default.countDocuments();
        const totalJobs = await Job_1.default.countDocuments();
        const activeJobs = await Job_1.default.countDocuments({ status: "open" });
        const totalApplications = await Application_1.default.countDocuments();
        const pendingApprovals = await User_1.default.countDocuments({ status: "pending" });
        const recentApplications = await Application_1.default.find()
            .populate({
            path: "studentId",
            populate: {
                path: "userId",
                select: "name email",
            },
        })
            .populate("jobId", "title company")
            .sort({ appliedAt: -1 })
            .limit(10);
        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents,
                    totalRecruiters,
                    totalJobs,
                    activeJobs,
                    totalApplications,
                    pendingApprovals,
                },
                recentApplications,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getDashboardStats = getDashboardStats;
const getAnalyticsTrends = async (req, res, next) => {
    try {
        const { timeRange, department } = req.query;
        const months = timeRange ? parseInt(timeRange) : 6;
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - months);
        const skillMatch = {};
        if (department && department !== "all") {
            skillMatch.department = department;
        }
        const skillDistribution = await Student_1.default.aggregate([
            { $match: skillMatch },
            { $unwind: "$skills" },
            {
                $project: {
                    skill: { $toLower: "$skills" }
                }
            },
            {
                $group: {
                    _id: "$skill",
                    value: { $sum: 1 },
                },
            },
            { $project: { name: "$_id", value: 1, _id: 0 } },
            { $sort: { value: -1 } },
            { $limit: 6 },
        ]);
        const applicationPipeline = [
            {
                $lookup: {
                    from: "students",
                    localField: "studentId",
                    foreignField: "_id",
                    as: "student"
                }
            },
            { $unwind: "$student" }
        ];
        const matchStage = {
            appliedAt: { $gte: startDate }
        };
        if (department && department !== "all") {
            matchStage["student.department"] = department;
        }
        applicationPipeline.push({ $match: matchStage });
        applicationPipeline.push({
            $group: {
                _id: {
                    year: { $year: "$appliedAt" },
                    month: { $month: "$appliedAt" },
                },
                total: { $sum: 1 },
                accepted: {
                    $sum: {
                        $cond: [{ $eq: ["$status", "accepted"] }, 1, 0],
                    },
                },
            },
        }, {
            $sort: { "_id.year": 1, "_id.month": 1 },
        });
        const monthlyStats = await Application_1.default.aggregate(applicationPipeline);
        const placementTrends = monthlyStats.map((stat) => {
            const date = new Date(stat._id.year, stat._id.month - 1);
            const monthName = date.toLocaleString("default", { month: "short" });
            const rate = stat.total > 0 ? Math.round((stat.accepted / stat.total) * 100) : 0;
            return {
                name: monthName,
                rate: rate,
                total: stat.total,
                accepted: stat.accepted
            };
        });
        res.status(200).json({
            success: true,
            data: {
                skillDistribution,
                placementTrends,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAnalyticsTrends = getAnalyticsTrends;
const deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(`[DELETE] Request to delete user: ${id}`);
        const userToDelete = await User_1.default.findById(id);
        if (!userToDelete) {
            console.log(`[DELETE] User not found: ${id}`);
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        if (userToDelete.role === "admin") {
            const adminCount = await User_1.default.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                res.status(400).json({
                    success: false,
                    message: "Cannot delete the last admin account",
                });
                return;
            }
        }
        await User_1.default.findByIdAndDelete(id);
        console.log(`[DELETE] User deleted: ${id}`);
        if (userToDelete.role === "student") {
            await Student_1.default.findOneAndDelete({ userId: id });
        }
        else if (userToDelete.role === "recruiter") {
            await Recruiter_1.default.findOneAndDelete({ userId: id });
        }
        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteUser = deleteUser;
const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, email, role } = req.body;
        const updateData = {};
        if (name)
            updateData.name = name;
        if (email)
            updateData.email = email;
        if (role)
            updateData.role = role;
        const user = await User_1.default.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).select("-password");
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateUser = updateUser;
//# sourceMappingURL=adminController.js.map