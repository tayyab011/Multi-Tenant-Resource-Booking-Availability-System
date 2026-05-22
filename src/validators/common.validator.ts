import { z } from "zod";

export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid id format");

export const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be HH:mm");

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const bookingConfigSchema = z.object({
  workingHours: z
    .object({
      start: timeSchema,
      end: timeSchema,
    })
    .optional(),
  minBookingDurationMinutes: z.number().int().positive().optional(),
  maxBookingDurationMinutes: z.number().int().positive().optional(),
  maxAdvanceBookingDays: z.number().int().nonnegative().optional(),
  slotIntervalMinutes: z.number().int().positive().optional(),
});
