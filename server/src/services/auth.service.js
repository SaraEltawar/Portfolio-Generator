import crypto from "node:crypto";
import { HttpError } from "../utils/http-error.js";

const SESSION_MS = 7 * 24 * 3600 * 1000;
const sha = s => crypto.createHash("sha256").update(s).digest("hex");

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}
export function verifyPassword(pw, stored) {
  const [alg, saltHex, hashHex] = String(stored).split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(pw, Buffer.from(saltHex, "hex"), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}
const DUMMY = hashPassword("dummy-password-for-timing");

export function validateCredentials({ email, password }) {
  const e = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new HttpError(400, "Enter a valid email");
  if (typeof password !== "string" || password.length < 8 || password.length > 200) throw new HttpError(400, "Password must be 8 to 200 characters");
  return { email: e, password };
}

export function createSession(db, userId) {
  const token = crypto.randomBytes(32).toString("base64url");
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)").run(sha(token), userId, Date.now() + SESSION_MS);
  return token;
}
export const destroySession = (db, token) => db.prepare("DELETE FROM sessions WHERE token_hash=?").run(sha(token));
export function userForToken(db, token) {
  if (!token) return null;
  return db.prepare("SELECT u.id,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").get(sha(token), Date.now()) || null;
}

export const cookieOpts = () => ({ httpOnly: true, sameSite: "lax", path: "/", maxAge: SESSION_MS, secure: process.env.NODE_ENV === "production" });
export function readCookie(req, name) {
  for (const part of String(req.headers.cookie || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return "";
}

export function makeLimiter(max = 10, windowMs = 15 * 60 * 1000) {
  const hits = new Map();
  return {
    check(key) {
      const now = Date.now(); const h = (hits.get(key) || []).filter(t => now - t < windowMs);
      hits.set(key, h);
      if (h.length >= max) throw new HttpError(429, "Too many attempts, try again later");
    },
    fail(key) { hits.set(key, [...(hits.get(key) || []), Date.now()]); },
    reset(key) { hits.delete(key); },
  };
}
export { DUMMY };
