import mongoose, { Schema, Document, Types } from "mongoose";

export type BookingStatus = "CONFIRMED" | "CANCELLED";

export interface IBooking extends Document {
  organizationId: Types.ObjectId;
  resourceId: Types.ObjectId;
  userId: Types.ObjectId;
  title?: string;
  notes?: string;
  startUtc: Date;
  endUtc: Date;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: "Resource",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, trim: true },
    notes: { type: String, trim: true },
    startUtc: { type: Date, required: true },
    endUtc: { type: Date, required: true },
    status: {
      type: String,
      enum: ["CONFIRMED", "CANCELLED"],
      default: "CONFIRMED",
    },
  },
  { timestamps: true },
);

bookingSchema.index({ resourceId: 1, startUtc: 1, endUtc: 1, status: 1 });
bookingSchema.index({ organizationId: 1, userId: 1, status: 1 });

export const Booking = mongoose.model<IBooking>("Booking", bookingSchema);
