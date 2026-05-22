import mongoose, { Schema, Document } from "mongoose";
import type { BookingConfig } from "../types/booking.types.js";

export interface IOrganization extends Document {
  name: string;
  timezone: string;
  bookingConfig: BookingConfig;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bookingConfigSchema = new Schema<BookingConfig>(
  {
    workingHours: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    minBookingDurationMinutes: { type: Number, required: true, min: 1 },
    maxBookingDurationMinutes: { type: Number, required: true, min: 1 },
    maxAdvanceBookingDays: { type: Number, required: true, min: 0 },
    slotIntervalMinutes: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const organizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true },
    timezone: { type: String, required: true },
    bookingConfig: { type: bookingConfigSchema, required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

organizationSchema.index({ name: 1 });

export const Organization = mongoose.model<IOrganization>(
  "Organization",
  organizationSchema,
);
