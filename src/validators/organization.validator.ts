import { z } from "zod";
import { bookingConfigSchema } from "./common.validator.js";

export const updateOrganizationSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(120).optional(),
    timezone: z.string().min(1).optional(),
    isActive: z.boolean().optional(),
    bookingConfig: bookingConfigSchema.optional(),
  }),
});
