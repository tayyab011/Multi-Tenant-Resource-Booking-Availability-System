import mongoose, { Schema, Document, Types } from "mongoose";

export type ResourceType = "MEETING_ROOM" | "DESK" | "DEVICE";

export interface IResource extends Document {
  organizationId: Types.ObjectId;
  name: string;
  type: ResourceType;
  description?: string;
  bufferMinutes: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<IResource>(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["MEETING_ROOM", "DESK", "DEVICE"],
      required: true,
    },
    description: { type: String, trim: true },
    bufferMinutes: { type: Number, required: true, min: 0, default: 0 },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

resourceSchema.index(
  { organizationId: 1, name: 1 },
  {
    unique: true,
    partialFilterExpression: { isDeleted: false },
  },
);

export const Resource = mongoose.model<IResource>("Resource", resourceSchema);
