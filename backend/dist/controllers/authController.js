"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = exports.verifyPassword = exports.login = exports.register = void 0;
const User_1 = __importDefault(require("../models/User"));
const Student_1 = __importDefault(require("../models/Student"));
const Recruiter_1 = __importDefault(require("../models/Recruiter"));
const jwt_1 = require("../utils/jwt");
const register = async (req, res, next) => {
    try {
        const { email, password, name, role, ...roleSpecificData } = req.body;
        const existingUser = await User_1.default.findOne({ email });
        if (existingUser) {
            res.status(400).json({
                success: false,
                message: "User with this email already exists",
            });
            return;
        }
        const user = await User_1.default.create({
            email,
            password,
            name,
            role,
            status: role === "student" ? "active" : "pending",
        });
        if (role === "student") {
            await Student_1.default.create({
                userId: user._id,
                rollNumber: roleSpecificData.rollNumber,
                department: roleSpecificData.department,
                cgpa: roleSpecificData.cgpa,
                graduationYear: roleSpecificData.graduationYear,
                skills: roleSpecificData.skills || [],
            });
        }
        else if (role === "recruiter") {
            await Recruiter_1.default.create({
                userId: user._id,
                companyName: roleSpecificData.companyName,
                designation: roleSpecificData.designation,
                companyWebsite: roleSpecificData.companyWebsite,
                phone: roleSpecificData.phone,
            });
        }
        const token = (0, jwt_1.generateToken)(user);
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                },
                token,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await User_1.default.findOne({ email }).select("+password");
        if (!user) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
            return;
        }
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
            return;
        }
        if (user.status !== "active") {
            res.status(403).json({
                success: false,
                message: "Your account is pending approval or has been suspended",
            });
            return;
        }
        const token = (0, jwt_1.generateToken)(user);
        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                },
                token,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const verifyPassword = async (req, res, next) => {
    try {
        const { password } = req.body;
        const userId = req.user?.userId;
        if (!userId) {
            res.status(401).json({ success: false, message: "Unauthorized" });
            return;
        }
        const user = await User_1.default.findById(userId).select("+password");
        if (!user) {
            res.status(404).json({ success: false, message: "User not found" });
            return;
        }
        const isValid = await user.comparePassword(password);
        if (!isValid) {
            res.status(401).json({ success: false, message: "Invalid password" });
            return;
        }
        res.status(200).json({ success: true, message: "Password verified" });
    }
    catch (error) {
        next(error);
    }
};
exports.verifyPassword = verifyPassword;
const getProfile = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const user = await User_1.default.findById(userId);
        if (!user) {
            res.status(404).json({
                success: false,
                message: "User not found",
            });
            return;
        }
        let profile = null;
        if (user.role === "student") {
            profile = await Student_1.default.findOne({ userId });
        }
        else if (user.role === "recruiter") {
            profile = await Recruiter_1.default.findOne({ userId });
        }
        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                },
                profile,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getProfile = getProfile;
//# sourceMappingURL=authController.js.map