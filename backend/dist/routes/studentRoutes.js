"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const studentController_1 = require("../controllers/studentController");
const auth_1 = require("../middleware/auth");
const authorize_1 = require("../middleware/authorize");
const router = (0, express_1.Router)();
router.get("/profile", auth_1.authenticate, (0, authorize_1.authorize)("student"), studentController_1.getProfile);
router.put("/profile", auth_1.authenticate, (0, authorize_1.authorize)("student"), studentController_1.updateProfile);
exports.default = router;
//# sourceMappingURL=studentRoutes.js.map