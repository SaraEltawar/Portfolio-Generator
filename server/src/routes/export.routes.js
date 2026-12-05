import { Router } from "express";
import { exportPortfolio } from "../controllers/export.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function exportRoutes() {
  const router = Router();
  router.post("/export", asyncHandler(exportPortfolio()));
  return router;
}
