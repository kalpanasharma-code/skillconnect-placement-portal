"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
const registerValidation = [
    (0, express_validator_1.body)("email").isEmail().withMessage("Please provide a valid email"),
    (0, express_validator_1.body)("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    (0, express_validator_1.body)("name").notEmpty().withMessage("Name is required"),
    (0, express_validator_1.body)("role").isIn(["student", "recruiter", "admin"]).withMessage("Invalid role"),
];
const loginValidation = [
    (0, express_validator_1.body)("email").isEmail().withMessage("Please provide a valid email"),
    (0, express_validator_1.body)("password").notEmpty().withMessage("Password is required"),
];
router.post("/register", (0, validation_1.validate)(registerValidation), authController_1.register);
router.post("/login", (0, validation_1.validate)(loginValidation), authController_1.login);
router.post("/login", (0, validation_1.validate)(loginValidation), authController_1.login);
router.post("/verify-password", auth_1.authenticate, authController_1.verifyPassword);
router.get("/profile", auth_1.authenticate, authController_1.getProfile);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map