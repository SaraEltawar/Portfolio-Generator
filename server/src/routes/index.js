import { Router } from "express";
import { authRoutes } from "./auth.routes.js";
import { exportRoutes } from "./export.routes.js";
import { githubRoutes } from "./github.routes.js";
import { portfolioRoutes } from "./portfolio.routes.js";

// Everything under /api.
export function apiRouter({ db, limiter, store, fetchImpl }) {
  const router = Router();
  router.use("/auth", authRoutes({ db, limiter }));
  router.use("/portfolios", portfolioRoutes({ db, store }));
  router.use(githubRoutes({ fetchImpl }));
  router.use(exportRoutes());
  return router;
}
