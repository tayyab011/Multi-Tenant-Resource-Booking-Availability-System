import { Resource } from "../model/resourceModel.js";
import { AppError } from "../errors/AppError.js";
import type { ResourceType } from "../model/resourceModel.js";

export const createResource = async (input: {
  organizationId: string;
  name: string;
  type: ResourceType;
  description?: string;
  bufferMinutes?: number;
}) => {
  try {
    return await Resource.create({
      organizationId: input.organizationId,
      name: input.name,
      type: input.type,
      description: input.description,
      bufferMinutes: input.bufferMinutes ?? 0,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AppError("Resource name must be unique within the organization", 409);
    }
    throw error;
  }
};

export const listResources = async (organizationId: string) => {
  return Resource.find({ organizationId, isDeleted: false }).sort({ name: 1 });
};

export const updateResource = async (
  organizationId: string,
  resourceId: string,
  updates: {
    name?: string;
    type?: ResourceType;
    description?: string;
    bufferMinutes?: number;
  },
) => {
  const resource = await Resource.findOne({
    _id: resourceId,
    organizationId,
    isDeleted: false,
  });
  if (!resource) {
    throw new AppError("Resource not found", 404);
  }

  if (updates.name) resource.name = updates.name;
  if (updates.type) resource.type = updates.type;
  if (updates.description !== undefined) {
    resource.description = updates.description;
  }
  if (typeof updates.bufferMinutes === "number") {
    resource.bufferMinutes = updates.bufferMinutes;
  }

  try {
    await resource.save();
    return resource;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AppError("Resource name must be unique within the organization", 409);
    }
    throw error;
  }
};

export const softDeleteResource = async (
  organizationId: string,
  resourceId: string,
) => {
  const resource = await Resource.findOneAndUpdate(
    { _id: resourceId, organizationId, isDeleted: false },
    { isDeleted: true },
    { new: true },
  );
  if (!resource) {
    throw new AppError("Resource not found", 404);
  }
  return resource;
};

export const getResourceForTenant = async (
  organizationId: string,
  resourceId: string,
) => {
  const resource = await Resource.findOne({
    _id: resourceId,
    organizationId,
    isDeleted: false,
  });
  if (!resource) {
    throw new AppError("Resource not found", 404);
  }
  return resource;
};
