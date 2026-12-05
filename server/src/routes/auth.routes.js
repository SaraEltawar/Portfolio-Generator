import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function authRoutes({ db, limiter }) {
  const router = Router();
  router.post("/register", asyncHandler(authController.register(db)));
  router.post("/login", asyncHandler(authController.login(db, limiter)));
  router.post("/logout", authController.logout(db));
  router.get("/me", authController.me(db));
  return router;
}
