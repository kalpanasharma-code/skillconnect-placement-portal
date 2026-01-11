"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = exports.getProfile = void 0;
const Student_1 = __importDefault(require("../models/Student"));
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const student = await Student_1.default.findOne({ userId });
        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student profile not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: student,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProfile = getProfile;
const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const { resume, skills, cgpa } = req.body;
        const student = await Student_1.default.findOne({ userId });
        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student profile not found",
            });
            return;
        }
        if (resume !== undefined)
            student.resume = resume;
        if (skills !== undefined)
            student.skills = skills;
        if (cgpa !== undefined)
            student.cgpa = cgpa;
        if (req.body.phone !== undefined)
            student.phone = req.body.phone;
        await student.save();
        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: student,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateProfile = updateProfile;
//# sourceMappingURL=studentController.js.map