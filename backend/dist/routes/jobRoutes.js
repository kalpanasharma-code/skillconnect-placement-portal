"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const jobController_1 = require("../controllers/jobController");
const auth_1 = require("../middleware/auth");
const authorize_1 = require("../middleware/authorize");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
const jobValidation = [
    (0, express_validator_1.body)("title").notEmpty().withMessage("Job title is required"),
    (0, express_validator_1.body)("description").notEmpty().withMessage("Job description is required"),
    (0, express_validator_1.body)("salary.min").isNumeric().withMessage("Minimum salary must be a number"),
    (0, express_validator_1.body)("salary.max").isNumeric().withMessage("Maximum salary must be a number"),
    (0, express_validator_1.body)("location").notEmpty().withMessage("Location is required"),
    (0, express_validator_1.body)("type").isIn(["full-time", "part-time", "internship", "contract"]).withMessage("Invalid job type"),
    (0, express_validator_1.body)("deadline").isISO8601().withMessage("Deadline must be a valid date"),
];
router.post("/", auth_1.authenticate, (0, authorize_1.authorize)("recruiter", "admin"), (0, validation_1.validate)(jobValidation), jobController_1.createJob);
router.get("/", auth_1.authenticate, jobController_1.getAllJobs);
router.get("/stats", auth_1.authenticate, (0, authorize_1.authorize)("recruiter"), jobController_1.getRecruiterStats);
router.get("/:id", auth_1.authenticate, jobController_1.getJobById);
router.put("/:id", auth_1.authenticate, (0, authorize_1.authorize)("recruiter", "admin"), jobController_1.updateJob);
router.delete("/:id", auth_1.authenticate, (0, authorize_1.authorize)("recruiter", "admin"), jobController_1.deleteJob);
exports.default = router;
//# sourceMappingURL=jobRoutes.js.map