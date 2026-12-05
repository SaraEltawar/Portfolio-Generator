import express from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";

// Optional: serve the built client for single-service deployment
// (no effect while client/dist does not exist).
export function serveClient(app, clientDist) {
  const indexHtml = join(clientDist, "index.html");
  if (!existsSync(indexHtml)) return;
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api/")) return next();
    res.sendFile(indexHtml);
  });
}
