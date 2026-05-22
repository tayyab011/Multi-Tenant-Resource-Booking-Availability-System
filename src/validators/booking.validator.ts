import { z } from "zod";
import { dateSchema, objectIdSchema } from "./common.validator.js";

export const createBookingSchema = z.object({
  body: z.object({
    resourceId: objectIdSchema,
    startLocal: z.string().datetime({ offset: true }),
    endLocal: z.string().datetime({ offset: true }),
    title: z.string().max(120).optional(),
    notes: z.string().max(500).optional(),
  }),
});

export const listBookingsSchema = z.object({
  query: z.object({
    resourceId: objectIdSchema.optional(),
    userId: objectIdSchema.optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  }),
});

export const bookingIdParamSchema = z.object({
  params: z.object({ bookingId: objectIdSchema }),
});

export const availabilitySchema = z.object({
  query: z.object({
    resourceId: objectIdSchema,
    date: dateSchema,
    durationMinutes: z.coerce.number().int().positive(),
  }),
});
