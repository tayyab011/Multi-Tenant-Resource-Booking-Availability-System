import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError.js";
import type { UserRole } from "../types/roles.js";

export const requireRoles =
  (...roles: UserRole[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Unauthorized", 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403));
    }
    next();
  };
