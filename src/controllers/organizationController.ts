import { Request, Response, NextFunction } from "express";
import * as organizationService from "../services/organizationService.js";

export const getMyOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organization = await organizationService.getOrganization(
      req.user!.organizationId,
    );
    res.status(200).json({ success: true, data: organization });
  } catch (error) {
    next(error);
  }
};

export const updateMyOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organization = await organizationService.updateOrganization(
      req.user!.organizationId,
      req.body,
    );
    res.status(200).json({
      success: true,
      message: "Organization updated",
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};
