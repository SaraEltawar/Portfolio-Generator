import { DEV_ORIGINS } from "../config/env.js";

// Mutating requests with a body must be JSON and, when a browser sends Origin, same-origin.
export function originGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (!DEV_ORIGINS.has(origin) && new URL(origin).host !== req.headers.host) {
        return res.status(403).json({ error: "Cross-origin request blocked" });
      }
    } catch {
      return res.status(403).json({ error: "Bad origin" });
    }
  }
  if (Number(req.headers["content-length"] || 0) > 0 && !req.is("application/json")) {
    return res.status(415).json({ error: "JSON required" });
  }
  next();
}
