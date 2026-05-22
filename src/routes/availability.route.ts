import express from "express";
import * as availabilityController from "../controllers/availabilityController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import { availabilitySchema } from "../validators/booking.validator.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  validate(availabilitySchema),
  availabilityController.getAvailability,
);

export default router;
