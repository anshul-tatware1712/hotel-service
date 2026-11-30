import { ForbiddenError } from "#utils/app.errors.js";
import type { NextFunction, Request, Response } from "express";

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const role = req.header("X-User-Role");
  if (role !== "admin") {
    throw new ForbiddenError("Admin access required");
  }
  next();
}
