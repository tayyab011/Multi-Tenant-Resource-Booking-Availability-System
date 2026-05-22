import { DateTime } from "luxon";
import { Booking } from "../model/bookingModel.js";
import { Organization } from "../model/organizationModel.js";
import { Resource } from "../model/resourceModel.js";
import { AppError } from "../errors/AppError.js";
import {
  durationMinutes,
  getWorkingWindow,
  toUtcInterval,
} from "../utility/dateUtility.js";
import {
  candidateInterval,
  hasBookingConflict,
} from "./bookingConflictService.js";

interface CreateBookingInput {
  organizationId: string;
  userId: string;
  resourceId: string;
  startLocal: string;
  endLocal: string;
  title?: string;
  notes?: string;
}

export const createBooking = async (input: CreateBookingInput) => {
  const organization = await Organization.findById(input.organizationId);
  if (!organization || !organization.isActive) {
    throw new AppError("Organization not found or inactive", 404);
  }

  const resource = await Resource.findOne({
    _id: input.resourceId,
    organizationId: input.organizationId,
    isDeleted: false,
  });
  if (!resource) {
    throw new AppError("Resource not found", 404);
  }

  const zone = organization.timezone;
  const config = organization.bookingConfig;
  const { start, end, startUtc, endUtc } = toUtcInterval(
    input.startLocal,
    input.endLocal,
    zone,
  );

  const bookingDuration = durationMinutes(start, end);
  if (bookingDuration < config.minBookingDurationMinutes) {
    throw new AppError(
      `Booking duration must be at least ${config.minBookingDurationMinutes} minutes`,
      400,
    );
  }
  if (bookingDuration > config.maxBookingDurationMinutes) {
    throw new AppError(
      `Booking duration cannot exceed ${config.maxBookingDurationMinutes} minutes`,
      400,
    );
  }

  const dateIso = start.toISODate()!;
  const { windowStart, windowEnd } = getWorkingWindow(dateIso, zone, config);
  if (start < windowStart || end > windowEnd) {
    throw new AppError("Booking is outside organization working hours", 400);
  }

  const today = DateTime.now().setZone(zone).startOf("day");
  const maxDay = today.plus({ days: config.maxAdvanceBookingDays });
  if (start.startOf("day") < today) {
    throw new AppError("Cannot book in the past", 400);
  }
  if (start.startOf("day") > maxDay) {
    throw new AppError("Booking exceeds advance booking window", 400);
  }

  if (start < DateTime.now().setZone(zone)) {
    throw new AppError("Cannot book a slot in the past", 400);
  }

  const overlapping = await Booking.find({
    organizationId: input.organizationId,
    resourceId: input.resourceId,
    status: "CONFIRMED",
    startUtc: { $lt: endUtc },
    endUtc: { $gt: startUtc },
  }).select("startUtc endUtc");

  const interval = candidateInterval(
    startUtc,
    endUtc,
    resource.bufferMinutes,
  );
  if (hasBookingConflict(interval, overlapping, resource.bufferMinutes)) {
    throw new AppError("Booking conflicts with an existing reservation", 409);
  }

  try {
    const booking = await Booking.create({
      organizationId: input.organizationId,
      resourceId: input.resourceId,
      userId: input.userId,
      title: input.title,
      notes: input.notes,
      startUtc,
      endUtc,
      status: "CONFIRMED",
    });
    return booking;
  } catch (error) {
    const duplicate =
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000;
    if (duplicate) {
      throw new AppError("Duplicate booking attempt", 409);
    }
    throw error;
  }
};

export const listBookings = async (
  organizationId: string,
  filters: { resourceId?: string; userId?: string; from?: string; to?: string },
) => {
  const query: Record<string, unknown> = {
    organizationId,
    status: "CONFIRMED",
  };

  if (filters.resourceId) query.resourceId = filters.resourceId;
  if (filters.userId) query.userId = filters.userId;
  if (filters.from || filters.to) {
    const range: Record<string, Date> = {};
    if (filters.from) range.$gte = new Date(filters.from);
    if (filters.to) range.$lte = new Date(filters.to);
    query.startUtc = range;
  }

  return Booking.find(query)
    .populate("resourceId", "name type")
    .populate("userId", "name email")
    .sort({ startUtc: 1 });
};

export const cancelBooking = async (
  bookingId: string,
  organizationId: string,
  userId: string,
  role: string,
) => {
  const booking = await Booking.findOne({
    _id: bookingId,
    organizationId,
    status: "CONFIRMED",
  });

  if (!booking) {
    throw new AppError("Booking not found", 404);
  }

  if (role !== "ORG_ADMIN" && booking.userId.toString() !== userId) {
    throw new AppError("You can only cancel your own bookings", 403);
  }

  booking.status = "CANCELLED";
  await booking.save();
  return booking;
};
