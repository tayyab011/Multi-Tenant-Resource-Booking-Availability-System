import mongoose from "mongoose";
import { Organization } from "../model/organizationModel.js";
import { User } from "../model/userModel.js";
import { AppError } from "../errors/AppError.js";
import { assertValidTimezone } from "../utility/dateUtility.js";
import { comparePassword, hashPassword } from "../utility/passwordUtility.js";
import { generateToken } from "../utility/tokenUtility.js";
import type { BookingConfig } from "../types/booking.types.js";
import type { UserRole } from "../types/roles.js";

const defaultBookingConfig = (): BookingConfig => ({
  workingHours: { start: "09:00", end: "18:00" },
  minBookingDurationMinutes: 15,
  maxBookingDurationMinutes: 240,
  maxAdvanceBookingDays: 30,
  slotIntervalMinutes: 15,
});

export const registerOrganization = async (input: {
  organizationName: string;
  timezone: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  bookingConfig?: Partial<BookingConfig>;
}) => {
  assertValidTimezone(input.timezone);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const organization = await Organization.create(
      [
        {
          name: input.organizationName,
          timezone: input.timezone,
          bookingConfig: {
            ...defaultBookingConfig(),
            ...input.bookingConfig,
          },
          isActive: true,
        },
      ],
      { session },
    );

    const org = organization[0];
    const user = await User.create(
      [
        {
          organizationId: org._id,
          name: input.adminName,
          email: input.adminEmail,
          password: await hashPassword(input.adminPassword),
          role: "ORG_ADMIN" as UserRole,
        },
      ],
      { session },
    );

    await session.commitTransaction();

    const admin = user[0];
    const token = generateToken({
      userId: String(admin._id),
      email: admin.email,
      role: admin.role,
      organizationId: String(org._id),
    });

    return { organization: org, user: admin, token };
  } catch (error) {
    await session.abortTransaction();
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AppError("Admin email already exists for this organization", 409);
    }
    throw error;
  } finally {
    session.endSession();
  }
};

export const login = async (
  organizationId: string,
  email: string,
  password: string,
) => {
  const user = await User.findOne({
    organizationId,
    email,
    isActive: true,
  }).select("+password");
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    throw new AppError("Invalid credentials", 401);
  }

  const organization = await Organization.findById(user.organizationId);
  if (!organization || !organization.isActive) {
    throw new AppError("Organization is inactive", 403);
  }

  const token = generateToken({
    userId: String(user._id),
    email: user.email,
    role: user.role,
    organizationId: String(user.organizationId),
  });

  return { user, organization, token };
};

export const createEmployee = async (input: {
  organizationId: string;
  name: string;
  email: string;
  password: string;
}) => {
  try {
    const employee = await User.create({
      organizationId: input.organizationId,
      name: input.name,
      email: input.email,
      password: await hashPassword(input.password),
      role: "EMPLOYEE",
    });
    return employee;
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AppError("Employee email already exists in this organization", 409);
    }
    throw error;
  }
};
