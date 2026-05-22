import express from "express";
import * as resourceController from "../controllers/resourceController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { requireRoles } from "../middlewares/roleMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import {
  createResourceSchema,
  resourceIdParamSchema,
  updateResourceSchema,
} from "../validators/resource.validator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", resourceController.listResources);
router.post(
  "/",
  requireRoles("ORG_ADMIN"),
  validate(createResourceSchema),
  resourceController.createResource,
);
router.patch(
  "/:resourceId",
  requireRoles("ORG_ADMIN"),
  validate(updateResourceSchema),
  resourceController.updateResource,
);
router.delete(
  "/:resourceId",
  requireRoles("ORG_ADMIN"),
  validate(resourceIdParamSchema),
  resourceController.deleteResource,
);

export default router;
