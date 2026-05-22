import { Request, Response, NextFunction } from "express";
import * as bookingService from "../services/bookingService.js";

export const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const booking = await bookingService.createBooking({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      resourceId: req.body.resourceId,
      startLocal: req.body.startLocal,
      endLocal: req.body.endLocal,
      title: req.body.title,
      notes: req.body.notes,
    });

    res.status(201).json({
      success: true,
      message: "Booking created",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const listBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId =
      req.user!.role === "EMPLOYEE"
        ? req.user!.userId
        : (req.query.userId as string | undefined);

    const bookings = await bookingService.listBookings(
      req.user!.organizationId,
      {
        resourceId: req.query.resourceId as string | undefined,
        userId,
        from: req.query.from as string | undefined,
        to: req.query.to as string | undefined,
      },
    );

    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const booking = await bookingService.cancelBooking(
      String(req.params.bookingId),
      req.user!.organizationId,
      req.user!.userId,
      req.user!.role,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};
