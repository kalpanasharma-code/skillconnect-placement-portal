"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const applicationController_1 = require("../controllers/applicationController");
const auth_1 = require("../middleware/auth");
const authorize_1 = require("../middleware/authorize");
const router = (0, express_1.Router)();
router.post("/jobs/:jobId/apply", auth_1.authenticate, (0, authorize_1.authorize)("student"), applicationController_1.createApplication);
router.get("/my-applications", auth_1.authenticate, (0, authorize_1.authorize)("student"), applicationController_1.getMyApplications);
router.get("/jobs/:jobId/applications", auth_1.authenticate, (0, authorize_1.authorize)("recruiter", "admin"), applicationController_1.getJobApplications);
router.get("/recruiter/all", auth_1.authenticate, (0, authorize_1.authorize)("recruiter"), applicationController_1.getRecruiterApplications);
router.patch("/:id/status", auth_1.authenticate, (0, authorize_1.authorize)("recruiter", "admin"), applicationController_1.updateApplicationStatus);
exports.default = router;
//# sourceMappingURL=applicationRoutes.js.map