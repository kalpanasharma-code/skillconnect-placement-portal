"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const authorize_1 = require("../middleware/authorize");
const router = (0, express_1.Router)();
router.get("/users", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.getAllUsers);
router.patch("/users/:id/status", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.updateUserStatus);
router.get("/dashboard/stats", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.getDashboardStats);
router.get("/analytics/trends", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.getAnalyticsTrends);
router.delete("/users/:id", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.deleteUser);
router.put("/users/:id", auth_1.authenticate, (0, authorize_1.authorize)("admin"), adminController_1.updateUser);
exports.default = router;
//# sourceMappingURL=adminRoutes.js.map