import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { AppError } from "../errors/AppError.js";

export const validate =
  (schema: ZodSchema) =>
  (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!parsed.success) {
      const details = parsed.error.flatten();
      return next(new AppError("Validation failed", 400, details));
    }

    if ("body" in parsed.data && parsed.data.body) {
      req.body = parsed.data.body;
    }
    if ("query" in parsed.data && parsed.data.query) {
      req.query = parsed.data.query as Request["query"];
    }
    if ("params" in parsed.data && parsed.data.params) {
      req.params = parsed.data.params as Request["params"];
    }

    next();
  };
