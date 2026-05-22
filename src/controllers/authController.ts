import { Request, Response, NextFunction } from "express";
import * as authService from "../services/authService.js";

export const registerOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.registerOrganization(req.body);
    res.status(201).json({
      success: true,
      message: "Organization registered",
      data: {
        organization: result.organization,
        user: {
          id: result.user._id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
        },
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await authService.login(
      req.body.organizationId,
      req.body.email,
      req.body.password,
    );
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: result.user._id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          organizationId: result.user.organizationId,
        },
        organization: result.organization,
        token: result.token,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const employee = await authService.createEmployee({
      organizationId: req.user!.organizationId,
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
    });

    res.status(201).json({
      success: true,
      message: "Employee created",
      data: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
