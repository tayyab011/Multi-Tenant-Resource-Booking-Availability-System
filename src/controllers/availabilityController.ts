import { Request, Response, NextFunction } from "express";
import * as organizationService from "../services/organizationService.js";
import * as resourceService from "../services/resourceService.js";
import { generateAvailabilitySlots } from "../services/availabilityService.js";

export const getAvailability = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organization = await organizationService.getOrganization(
      req.user!.organizationId,
    );
    const resource = await resourceService.getResourceForTenant(
      req.user!.organizationId,
      req.query.resourceId as string,
    );

    const slots = await generateAvailabilitySlots({
      organization,
      resource,
      date: req.query.date as string,
      durationMinutes: Number(req.query.durationMinutes),
    });

    res.status(200).json({
      success: true,
      data: {
        organizationTimezone: organization.timezone,
        resourceId: resource._id,
        date: req.query.date,
        durationMinutes: Number(req.query.durationMinutes),
        slots,
      },
    });
  } catch (error) {
    next(error);
  }
};
