import express from "express";
import { CLIENT_DIST } from "./config/env.js";
import { openDb } from "./db/index.js";
import { bodyParserErrorHandler } from "./middleware/errorHandler.js";
import { originGuard } from "./middleware/originGuard.js";
import { serveClient } from "./middleware/serveClient.js";
import { apiRouter } from "./routes/index.js";
import { makeLimiter } from "./services/auth.service.js";
import { portfolioStore } from "./services/portfolio.service.js";

export function createApp({ fetchImpl = fetch, db = openDb() } = {}) {
  const app = express();
  const store = portfolioStore(db);
  const limiter = makeLimiter();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "4mb" }));
  app.use(bodyParserErrorHandler);
  app.use(originGuard);
  app.use("/api", apiRouter({ db, limiter, store, fetchImpl }));
  serveClient(app, CLIENT_DIST);

  return app;
}
