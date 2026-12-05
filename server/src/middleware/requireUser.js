import { readCookie, userForToken } from "../services/auth.service.js";

// Saved portfolios are always scoped to the signed-in user.
export function requireUser(db) {
  return (req, res, next) => {
    const user = userForToken(db, readCookie(req, "sid"));
    if (!user) return res.status(401).json({ error: "Sign in required" });
    req.user = user;
    next();
  };
}
