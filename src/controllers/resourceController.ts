import { Request, Response, NextFunction } from "express";
import * as resourceService from "../services/resourceService.js";

export const createResource = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const resource = await resourceService.createResource({
      organizationId: req.user!.organizationId,
      ...req.body,
    });
    res.status(201).json({
      success: true,
      message: "Resource created",
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};

export const listResources = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const resources = await resourceService.listResources(
      req.user!.organizationId,
    );
    res.status(200).json({ success: true, data: resources });
  } catch (error) {
    next(error);
  }
};

export const updateResource = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const resource = await resourceService.updateResource(
      req.user!.organizationId,
      String(req.params.resourceId),
      req.body,
    );
    res.status(200).json({
      success: true,
      message: "Resource updated",
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteResource = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const resource = await resourceService.softDeleteResource(
      req.user!.organizationId,
      String(req.params.resourceId),
    );
    res.status(200).json({
      success: true,
      message: "Resource deleted",
      data: resource,
    });
  } catch (error) {
    next(error);
  }
};
