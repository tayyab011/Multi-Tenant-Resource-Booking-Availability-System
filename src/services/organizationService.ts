import { Organization } from "../model/organizationModel.js";
import { AppError } from "../errors/AppError.js";
import { assertValidTimezone } from "../utility/dateUtility.js";
import type { BookingConfig } from "../types/booking.types.js";

export const getOrganization = async (organizationId: string) => {
  const organization = await Organization.findById(organizationId);
  if (!organization) {
    throw new AppError("Organization not found", 404);
  }
  return organization;
};

export const updateOrganization = async (
  organizationId: string,
  updates: {
    name?: string;
    timezone?: string;
    bookingConfig?: Partial<BookingConfig>;
    isActive?: boolean;
  },
) => {
  const organization = await Organization.findById(organizationId);
  if (!organization) {
    throw new AppError("Organization not found", 404);
  }

  if (updates.timezone) {
    assertValidTimezone(updates.timezone);
    organization.timezone = updates.timezone;
  }
  if (updates.name) organization.name = updates.name;
  if (typeof updates.isActive === "boolean") {
    organization.isActive = updates.isActive;
  }
  if (updates.bookingConfig) {
    organization.bookingConfig = {
      ...organization.bookingConfig,
      ...updates.bookingConfig,
      workingHours: {
        ...organization.bookingConfig.workingHours,
        ...updates.bookingConfig.workingHours,
      },
    };
  }

  await organization.save();
  return organization;
};
