import { z } from "zod";
import { objectIdSchema } from "./common.validator.js";

const resourceType = z.enum(["MEETING_ROOM", "DESK", "DEVICE"]);

export const createResourceSchema = z.object({
  body: z.object({
    name: z.string().min(1).max(120),
    type: resourceType,
    description: z.string().max(500).optional(),
    bufferMinutes: z.number().int().nonnegative().optional(),
  }),
});

export const updateResourceSchema = z.object({
  params: z.object({ resourceId: objectIdSchema }),
  body: z.object({
    name: z.string().min(1).max(120).optional(),
    type: resourceType.optional(),
    description: z.string().max(500).optional(),
    bufferMinutes: z.number().int().nonnegative().optional(),
  }),
});

export const resourceIdParamSchema = z.object({
  params: z.object({ resourceId: objectIdSchema }),
});
