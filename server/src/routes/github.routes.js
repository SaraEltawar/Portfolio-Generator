import { Router } from "express";
import { getGithubProfile } from "../controllers/github.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function githubRoutes({ fetchImpl }) {
  const router = Router();
  router.get("/github/:username", asyncHandler(getGithubProfile(fetchImpl)));
  return router;
}
