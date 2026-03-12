import { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import { AppError } from "./errorHandler";

export function validate(req: Request, _res: Response, next: NextFunction): void {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const first = errors.array()[0];
    const message = first && "msg" in first ? String(first.msg) : "Validation failed";
    next(new AppError(400, message, "VALIDATION_ERROR"));
    return;
  }
  next();
}
