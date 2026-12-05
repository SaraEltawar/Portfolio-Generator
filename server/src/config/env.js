import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// src/config/env.js -> server/
export const SERVER_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

// The built React app, served by Express when it exists (single-service mode).
export const CLIENT_DIST = process.env.CLIENT_DIST || resolve(SERVER_ROOT, "..", "client", "dist");

// The Vite dev server, plus any extra origins allowed through ALLOWED_ORIGINS.
export const DEV_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.ALLOWED_ORIGINS || "").split(",").filter(Boolean),
]);
