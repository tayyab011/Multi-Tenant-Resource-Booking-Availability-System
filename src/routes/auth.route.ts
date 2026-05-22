import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { requireRoles } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import {
  createEmployeeSchema,
  loginSchema,
  registerOrganizationSchema,
} from "../validators/auth.validator.js";

const router = express.Router();

router.post(
  "/register-organization",
  validate(registerOrganizationSchema),
  authController.registerOrganization,
);
router.post("/login", validate(loginSchema), authController.login);
router.post(
  "/employees",
  authMiddleware,
  requireRoles("ORG_ADMIN"),
  validate(createEmployeeSchema),
  authController.createEmployee,
);

export default router;
