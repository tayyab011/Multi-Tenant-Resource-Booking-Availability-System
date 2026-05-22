import { Request, Response, NextFunction } from "express";
import { decodeToken } from "../utility/tokenUtility.js";
import { AppError } from "../errors/AppError.js";
import type { UserRole } from "../types/roles.js";

const extractBearerToken = (req: Request): string | undefined => {
  const header = req.headers.authorization?.trim();
  if (header) {
    if (header.toLowerCase().startsWith("bearer ")) {
      return header.slice(7).trim();
    }
    return header;
  }
  return req.cookies?.token?.trim();
};

const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const token = extractBearerToken(req);

  if (!token) {
    return next(new AppError("Unauthorized", 401));
  }

  const decoded = decodeToken(token);
  if (!decoded) {
    return next(new AppError("Invalid or expired token", 401));
  }

  req.user = {
    userId: decoded.userId,
    email: decoded.email,
    role: decoded.role as UserRole,
    organizationId: decoded.organizationId,
  };

  next();
};

export default authMiddleware;
