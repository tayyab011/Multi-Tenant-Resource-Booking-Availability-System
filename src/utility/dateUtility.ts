import { DateTime, IANAZone } from "luxon";
import { AppError } from "../errors/AppError.js";
import type { BookingConfig } from "../types/booking.types.js";

export const assertValidTimezone = (timezone: string): void => {
  if (!IANAZone.isValidZone(timezone)) {
    throw new AppError(`Invalid timezone: ${timezone}`, 400);
  }
};

export const parseTimeOnDate = (
  dateIso: string,
  timeHHmm: string,
  zone: string,
): DateTime => {
  const [hour, minute] = timeHHmm.split(":").map(Number);
  if (
    Number.isNaN(hour) ||
    Number.isNaN(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    throw new AppError(`Invalid time format: ${timeHHmm}`, 400);
  }

  const base = DateTime.fromISO(dateIso, { zone });
  if (!base.isValid) {
    throw new AppError(`Invalid date: ${dateIso}`, 400);
  }

  return base.set({ hour, minute, second: 0, millisecond: 0 });
};

export const toUtcInterval = (
  startLocalIso: string,
  endLocalIso: string,
  zone: string,
): { startUtc: Date; endUtc: Date; start: DateTime; end: DateTime } => {
  const start = DateTime.fromISO(startLocalIso, { zone });
  const end = DateTime.fromISO(endLocalIso, { zone });

  if (!start.isValid || !end.isValid) {
    throw new AppError("Invalid booking datetime", 400);
  }
  if (end <= start) {
    throw new AppError("Booking end must be after start", 400);
  }

  return {
    start,
    end,
    startUtc: start.toUTC().toJSDate(),
    endUtc: end.toUTC().toJSDate(),
  };
};

export const getDayUtcBounds = (
  dateIso: string,
  zone: string,
): { dayStartUtc: Date; dayEndUtc: Date } => {
  const dayStart = DateTime.fromISO(dateIso, { zone }).startOf("day");
  const dayEnd = dayStart.endOf("day");
  return {
    dayStartUtc: dayStart.toUTC().toJSDate(),
    dayEndUtc: dayEnd.toUTC().toJSDate(),
  };
};

export const getWorkingWindow = (
  dateIso: string,
  zone: string,
  config: BookingConfig,
): { windowStart: DateTime; windowEnd: DateTime } => {
  const windowStart = parseTimeOnDate(
    dateIso,
    config.workingHours.start,
    zone,
  );
  const windowEnd = parseTimeOnDate(dateIso, config.workingHours.end, zone);

  if (windowEnd <= windowStart) {
    throw new AppError("Working hours end must be after start", 400);
  }

  return { windowStart, windowEnd };
};

export const durationMinutes = (start: DateTime, end: DateTime): number => {
  return Math.round(end.diff(start, "minutes").minutes);
};
