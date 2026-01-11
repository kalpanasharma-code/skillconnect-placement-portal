"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecruiterStats = exports.deleteJob = exports.updateJob = exports.getJobById = exports.getAllJobs = exports.createJob = void 0;
const Job_1 = __importDefault(require("../models/Job"));
const Recruiter_1 = __importDefault(require("../models/Recruiter"));
const Student_1 = __importDefault(require("../models/Student"));
const Application_1 = __importDefault(require("../models/Application"));
const createJob = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const recruiter = await Recruiter_1.default.findOne({ userId });
        if (!recruiter) {
            res.status(404).json({
                success: false,
                message: "Recruiter profile not found",
            });
            return;
        }
        if (recruiter.verificationStatus !== "verified") {
            res.status(403).json({
                success: false,
                message: "Your recruiter account must be verified to post jobs",
            });
            return;
        }
        const job = await Job_1.default.create({
            ...req.body,
            company: recruiter.companyName,
            recruiterId: recruiter._id,
        });
        await Recruiter_1.default.findByIdAndUpdate(recruiter._id, {
            $inc: { jobsPosted: 1 },
        });
        res.status(201).json({
            success: true,
            message: "Job posted successfully",
            data: job,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createJob = createJob;
const getAllJobs = async (req, res, next) => {
    try {
        const { status, type, search } = req.query;
        const userId = req.user?.userId;
        const userRole = req.user?.role;
        const filter = {};
        if (status) {
            filter.status = status;
        }
        else {
            filter.status = "open";
        }
        if (type) {
            filter.type = type;
        }
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { company: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
            ];
        }
        if (userRole === "recruiter") {
            const recruiter = await Recruiter_1.default.findOne({ userId });
            if (recruiter) {
                filter.recruiterId = recruiter._id;
            }
        }
        const student = await Student_1.default.findOne({ userId });
        if (student) {
            const conditions = [];
            if (student.department) {
                const departmentQuery = {
                    $or: [
                        { "eligibility.departments": { $regex: `^${student.department.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } },
                        { "eligibility.departments": { $size: 0 } },
                        { "eligibility.departments": { $exists: false } }
                    ]
                };
                if (student.department.toLowerCase().includes('computer science') || student.department.toLowerCase().includes('cse')) {
                    departmentQuery.$or[0]["eligibility.departments"] = { $regex: /^(cse|computer science|cs|Computer Science \(CSE\))$/i };
                }
                conditions.push(departmentQuery);
            }
            if (student.cgpa) {
                conditions.push({
                    $or: [
                        { "eligibility.minCGPA": { $lte: student.cgpa } },
                        { "eligibility.minCGPA": { $exists: false } },
                        { "eligibility.minCGPA": 0 },
                        { "eligibility.minCGPA": null }
                    ]
                });
            }
            if (student.graduationYear) {
                conditions.push({
                    $or: [
                        { "eligibility.graduationYear": student.graduationYear },
                        { "eligibility.graduationYear": { $size: 0 } },
                        { "eligibility.graduationYear": { $exists: false } }
                    ]
                });
            }
            if (conditions.length > 0) {
                filter.$and = conditions;
            }
        }
        const jobs = await Job_1.default.find(filter).populate("recruiterId", "companyName designation").sort({ createdAt: -1 }).lean();
        let data = jobs;
        if (userRole === "recruiter") {
            data = await Promise.all(jobs.map(async (job) => {
                const counts = await Application_1.default.aggregate([
                    { $match: { jobId: job._id } },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: 1 },
                            shortlisted: { $sum: { $cond: [{ $eq: ["$status", "shortlisted"] }, 1, 0] } },
                            placed: { $sum: { $cond: [{ $eq: ["$status", "placed"] }, 1, 0] } }
                        }
                    }
                ]);
                return {
                    ...job,
                    applicantsCount: counts[0]?.total || 0,
                    shortlistedCount: counts[0]?.shortlisted || 0,
                    placedCount: counts[0]?.placed || 0
                };
            }));
        }
        res.status(200).json({
            success: true,
            count: data.length,
            data: data,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAllJobs = getAllJobs;
const getJobById = async (req, res, next) => {
    try {
        const { id } = req.params;
        const job = await Job_1.default.findById(id).populate("recruiterId", "companyName designation companyWebsite");
        if (!job) {
            res.status(404).json({
                success: false,
                message: "Job not found",
            });
            return;
        }
        res.status(200).json({
            success: true,
            data: job,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getJobById = getJobById;
const updateJob = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const job = await Job_1.default.findById(id);
        if (!job) {
            res.status(404).json({
                success: false,
                message: "Job not found",
            });
            return;
        }
        const recruiter = await Recruiter_1.default.findOne({ userId });
        if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
            res.status(403).json({
                success: false,
                message: "You are not authorized to update this job",
            });
            return;
        }
        const updatedJob = await Job_1.default.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true,
        });
        res.status(200).json({
            success: true,
            message: "Job updated successfully",
            data: updatedJob,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateJob = updateJob;
const deleteJob = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const job = await Job_1.default.findById(id);
        if (!job) {
            res.status(404).json({
                success: false,
                message: "Job not found",
            });
            return;
        }
        if (req.user?.role !== "admin") {
            const recruiter = await Recruiter_1.default.findOne({ userId });
            if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
                res.status(403).json({
                    success: false,
                    message: "You are not authorized to delete this job",
                });
                return;
            }
        }
        await Job_1.default.findByIdAndDelete(id);
        res.status(200).json({
            success: true,
            message: "Job deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteJob = deleteJob;
const getRecruiterStats = async (req, res, next) => {
    try {
        const userId = req.user?.userId;
        const recruiter = await Recruiter_1.default.findOne({ userId });
        if (!recruiter) {
            res.status(404).json({ success: false, message: "Recruiter not found" });
            return;
        }
        const jobs = await Job_1.default.find({ recruiterId: recruiter._id });
        const jobIds = jobs.map(j => j._id);
        const totalApplicants = await Application_1.default.countDocuments({ jobId: { $in: jobIds } });
        const activePostings = jobs.filter(j => j.status === 'open').length;
        const pendingReviews = await Application_1.default.countDocuments({ jobId: { $in: jobIds }, status: 'applied' });
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        const interviewsToday = await Application_1.default.countDocuments({
            jobId: { $in: jobIds },
            interviewDate: { $gte: startOfToday, $lte: endOfToday }
        });
        const recentApplications = await Application_1.default.find({ jobId: { $in: jobIds } })
            .populate({
            path: 'studentId',
            populate: { path: 'userId', select: 'name email' }
        })
            .populate('jobId', 'title')
            .sort({ appliedAt: -1 })
            .limit(5);
        res.status(200).json({
            success: true,
            data: {
                activePostings,
                totalApplicants,
                interviewsToday,
                pendingReviews,
                recentApplications
            }
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRecruiterStats = getRecruiterStats;
//# sourceMappingURL=jobController.js.map