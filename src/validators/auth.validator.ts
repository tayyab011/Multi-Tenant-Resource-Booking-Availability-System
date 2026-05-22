import { z } from "zod";
import { bookingConfigSchema } from "./common.validator.js";

export const registerOrganizationSchema = z.object({
  body: z.object({
    organizationName: z.string().min(2).max(120),
    timezone: z.string().min(1),
    adminName: z.string().min(2).max(80),
    adminEmail: z.string().email(),
    adminPassword: z.string().min(8).max(128),
    bookingConfig: bookingConfigSchema.optional(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    organizationId: z
      .string()
      .regex(/^[a-f\d]{24}$/i, "Invalid organization id"),
    email: z.string().email(),
    password: z.string().min(1),
  }),
});

export const createEmployeeSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    password: z.string().min(8).max(128),
  }),
});
