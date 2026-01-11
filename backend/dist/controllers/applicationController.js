"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateApplicationStatus = exports.getJobApplications = exports.getRecruiterApplications = exports.getMyApplications = exports.createApplication = void 0;
const Application_1 = __importDefault(require("../models/Application"));
const Job_1 = __importDefault(require("../models/Job"));
const Student_1 = __importDefault(require("../models/Student"));
const Recruiter_1 = __importDefault(require("../models/Recruiter"));
const createApplication = async (req, res, next) => {
    try {
        const { jobId } = req.params;
        const { coverLetter } = req.body;
        const userId = req.user?.userId;
        const student = await Student_1.default.findOne({ userId });
        if (!student) {
            res.status(404).json({
                success: false,
                message: "Student profile not found",
            });
            return;
        }
        const job = await Job_1.default.findById(jobId);
        if (!job) {
            res.status(404).json({
                success: false,
                message: "Job not found",
            });
            return;
        }
        if (job.status !== "open") {
            res.status(400).json({
                success: false,
                message: "This job is no longer accepting applications",
            });
            return;
        }
        const existingApplication = await Application_1.default.findOne({
            jobId,
            studentId: student._id,
        });
        if (existingApplication) {
            res.status(400).json({
                success: false,
                message: "You have already applied to this job",
            });
            return;
        }
        if (job.eligibility.departments && job.eligibility.departments.length > 0) {
            const studentDept = student.department || "";
            let isEligibleDept = job.eligibility.departments.some((d) => d.toLowerCase() === studentDept.toLowerCase());
            if (!isEligibleDept && (studentDept.toLowerCase().includes('computer science') || studentDept.toLowerCase().includes('cse'))) {
                const csRegex = /^(cse|computer science|cs|Computer Science \(CSE\))$/i;
                isEligibleDept = job.eligibility.departments.some((d) => csRegex.test(d));
            }
            if (!isEligibleDept) {
                res.status(403).json({
                    success: false,
                    message: "You are not eligible for this job (department mismatch)",
                });
                return;
            }
        }
        if (job.eligibility.minCGPA && student.cgpa < job.eligibility.minCGPA) {
            res.status(403).json({
                success: false,
                message: `Minimum CGPA required: ${job.eligibility.minCGPA}`,
            });
            return;
        }
        if (job.eligibility.graduationYear && job.eligibility.graduationYear.length > 0) {
            if (!job.eligibility.graduationYear.includes(student.graduationYear)) {
                res.status(403).json({
                    success: false,
                    message: "You are not eligible for this job (graduation year mismatch)",
                });
                return;
            }
        }
        const matchScore = calculateMatchScore(student.skills, job.requirements);
        const application = await Application_1.default.create({
            jobId,
            studentId: student._id,
            coverLetter,
            matchScore,
        });
        await Job_1.default.findByIdAndUpdate(jobId, {
            $inc: { applicantsCount: 1 },
        });
        res.status(201).json({
            success: true,
            message: "Application submitted successfully",
            data: application,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.createApplication = createApplication;
const getMyApplications = async (req, res, next) => {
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
        const applications = await Application_1.default.find({ studentId: student._id })
            .populate({
            path: "jobId",
            select: "title company location type salary deadline status",
        })
            .sort({ appliedAt: -1 });
        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyApplications = getMyApplications;
const getRecruiterApplications = async (req, res, next) => {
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
        const jobs = await Job_1.default.find({ recruiterId: recruiter._id });
        const jobIds = jobs.map(j => j._id);
        const applications = await Application_1.default.find({ jobId: { $in: jobIds } })
            .populate({
            path: "studentId",
            populate: { path: "userId", select: "name email" }
        })
            .populate("jobId", "title company")
            .sort({ appliedAt: -1 });
        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getRecruiterApplications = getRecruiterApplications;
const getJobApplications = async (req, res, next) => {
    try {
        const { jobId } = req.params;
        const userId = req.user?.userId;
        const job = await Job_1.default.findById(jobId);
        if (!job) {
            res.status(404).json({
                success: false,
                message: "Job not found",
            });
            return;
        }
        if (req.user?.role === "recruiter") {
            const recruiter = await Recruiter_1.default.findOne({ userId });
            if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
                res.status(403).json({
                    success: false,
                    message: "You are not authorized to view applications for this job",
                });
                return;
            }
        }
        const applications = await Application_1.default.find({ jobId })
            .populate({
            path: "studentId",
            populate: {
                path: "userId",
                select: "name email",
            },
        })
            .sort({ matchScore: -1, appliedAt: -1 });
        res.status(200).json({
            success: true,
            count: applications.length,
            data: applications,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getJobApplications = getJobApplications;
const updateApplicationStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, interviewDate, feedback } = req.body;
        const userId = req.user?.userId;
        const application = await Application_1.default.findById(id).populate("jobId");
        if (!application) {
            res.status(404).json({
                success: false,
                message: "Application not found",
            });
            return;
        }
        if (req.user?.role === "recruiter") {
            const recruiter = await Recruiter_1.default.findOne({ userId });
            const job = application.jobId;
            if (!recruiter || !job.recruiterId.equals(recruiter._id)) {
                res.status(403).json({
                    success: false,
                    message: "You are not authorized to update this application",
                });
                return;
            }
        }
        application.status = status || application.status;
        application.interviewDate = interviewDate || application.interviewDate;
        application.feedback = feedback || application.feedback;
        await application.save();
        res.status(200).json({
            success: true,
            message: "Application status updated successfully",
            data: application,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.updateApplicationStatus = updateApplicationStatus;
function calculateMatchScore(studentSkills, jobRequirements) {
    if (!jobRequirements || jobRequirements.length === 0)
        return 75;
    if (!studentSkills || studentSkills.length === 0)
        return 0;
    const matchedRequirements = jobRequirements.filter((req) => studentSkills.some((skill) => req.toLowerCase().trim().includes(skill.toLowerCase().trim()) ||
        skill.toLowerCase().trim().includes(req.toLowerCase().trim())));
    const score = Math.round((matchedRequirements.length / jobRequirements.length) * 100);
    return Math.min(score, 100);
}
//# sourceMappingURL=applicationController.js.map