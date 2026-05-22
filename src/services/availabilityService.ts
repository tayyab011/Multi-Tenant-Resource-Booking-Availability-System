import { DateTime } from "luxon";
import { Booking } from "../model/bookingModel.js";
import type { IOrganization } from "../model/organizationModel.js";
import type { IResource } from "../model/resourceModel.js";
import { AppError } from "../errors/AppError.js";
import { getDayUtcBounds, getWorkingWindow } from "../utility/dateUtility.js";
import type { AvailabilitySlot } from "../types/booking.types.js";
import {
  candidateInterval,
  hasBookingConflict,
} from "./bookingConflictService.js";

interface AvailabilityInput {
  organization: IOrganization;
  resource: IResource;
  date: string;
  durationMinutes: number;
}

export const generateAvailabilitySlots = async (
  input: AvailabilityInput,
): Promise<AvailabilitySlot[]> => {
  const { organization, resource, date, durationMinutes: duration } = input;

  if (!organization.isActive) {
    throw new AppError("Organization is inactive", 403);
  }

  const config = organization.bookingConfig;
  const zone = organization.timezone;

  if (duration < config.minBookingDurationMinutes) {
    throw new AppError(
      `Duration must be at least ${config.minBookingDurationMinutes} minutes`,
      400,
    );
  }
  if (duration > config.maxBookingDurationMinutes) {
    throw new AppError(
      `Duration cannot exceed ${config.maxBookingDurationMinutes} minutes`,
      400,
    );
  }

  const requestDay = DateTime.fromISO(date, { zone }).startOf("day");
  const today = DateTime.now().setZone(zone).startOf("day");
  const maxDay = today.plus({ days: config.maxAdvanceBookingDays });

  if (requestDay < today) {
    throw new AppError("Cannot request availability for past dates", 400);
  }
  if (requestDay > maxDay) {
    throw new AppError(
      `Date exceeds maximum advance booking window of ${config.maxAdvanceBookingDays} days`,
      400,
    );
  }

  const { windowStart, windowEnd } = getWorkingWindow(date, zone, config);
  const { dayStartUtc, dayEndUtc } = getDayUtcBounds(date, zone);

  const bookings = await Booking.find({
    organizationId: organization._id,
    resourceId: resource._id,
    status: "CONFIRMED",
    startUtc: { $lt: dayEndUtc },
    endUtc: { $gt: dayStartUtc },
  })
    .select("startUtc endUtc")
    .lean();

  const slots: AvailabilitySlot[] = [];
  let cursor = windowStart;
  const step = config.slotIntervalMinutes;
  const bufferMinutes = resource.bufferMinutes;
  const now = DateTime.now().setZone(zone);

  while (cursor.plus({ minutes: duration }) <= windowEnd) {
    const slotEnd = cursor.plus({ minutes: duration });
    const slotStartUtc = cursor.toUTC().toJSDate();
    const slotEndUtc = slotEnd.toUTC().toJSDate();
    const interval = candidateInterval(
      slotStartUtc,
      slotEndUtc,
      bufferMinutes,
    );

    if (
      cursor >= now &&
      !hasBookingConflict(interval, bookings, bufferMinutes)
    ) {
      slots.push({
        startUtc: cursor.toUTC().toISO()!,
        endUtc: slotEnd.toUTC().toISO()!,
        startLocal: cursor.toISO()!,
        endLocal: slotEnd.toISO()!,
      });
    }

    cursor = cursor.plus({ minutes: step });
  }

  return slots;
};
