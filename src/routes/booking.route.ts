import express from "express";
import * as bookingController from "../controllers/bookingController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { validate } from "../middlewares/validateMiddleware.js";
import {
  bookingIdParamSchema,
  createBookingSchema,
  listBookingsSchema,
} from "../validators/booking.validator.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", validate(listBookingsSchema), bookingController.listBookings);
router.post("/", validate(createBookingSchema), bookingController.createBooking);
router.patch(
  "/:bookingId/cancel",
  validate(bookingIdParamSchema),
  bookingController.cancelBooking,
);

export default router;
