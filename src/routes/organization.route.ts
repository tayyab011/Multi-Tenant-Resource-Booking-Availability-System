import express from "express";
import * as organizationController from "../controllers/organizationController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { requireRoles } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { updateOrganizationSchema } from "../validators/organization.validator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", organizationController.getMyOrganization);
router.patch(
  "/",
  requireRoles("ORG_ADMIN"),
  validate(updateOrganizationSchema),
  organizationController.updateMyOrganization,
);

export default router;
