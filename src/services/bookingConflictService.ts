import type { IBooking } from "../model/bookingModel.js";
import type { TimeInterval } from "../types/booking.types.js";

const toMs = (date: Date): number => date.getTime();

export const expandIntervalWithBuffer = (
  startUtc: Date,
  endUtc: Date,
  bufferMinutes: number,
): TimeInterval => {
  const bufferMs = bufferMinutes * 60 * 1000;
  return {
    startMs: toMs(startUtc),
    endMs: toMs(endUtc) + bufferMs,
  };
};

export const intervalsOverlap = (
  a: TimeInterval,
  b: TimeInterval,
): boolean => {
  return a.startMs < b.endMs && b.startMs < a.endMs;
};

export const hasBookingConflict = (
  candidate: TimeInterval,
  bookings: Pick<IBooking, "startUtc" | "endUtc">[],
  bufferMinutes: number,
): boolean => {
  for (const booking of bookings) {
    const occupied = expandIntervalWithBuffer(
      booking.startUtc,
      booking.endUtc,
      bufferMinutes,
    );
    if (intervalsOverlap(candidate, occupied)) {
      return true;
    }
  }
  return false;
};

export const candidateInterval = (
  startUtc: Date,
  endUtc: Date,
  bufferMinutes: number,
): TimeInterval => {
  return expandIntervalWithBuffer(startUtc, endUtc, bufferMinutes);
};
