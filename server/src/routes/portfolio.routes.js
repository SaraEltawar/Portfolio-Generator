import { Router } from "express";
import * as portfolioController from "../controllers/portfolio.controller.js";
import { requireUser } from "../middleware/requireUser.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function portfolioRoutes({ db, store }) {
  const router = Router();
  router.use(requireUser(db));
  router.get("/", portfolioController.list(store));
  router.post("/", asyncHandler(portfolioController.create(store)));
  router.get("/:id", asyncHandler(portfolioController.get(store)));
  router.put("/:id", asyncHandler(portfolioController.update(store)));
  router.delete("/:id", asyncHandler(portfolioController.remove(store)));
  return router;
}
