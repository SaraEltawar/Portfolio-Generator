import {
  DUMMY,
  cookieOpts,
  createSession,
  destroySession,
  hashPassword,
  readCookie,
  userForToken,
  validateCredentials,
  verifyPassword,
} from "../services/auth.service.js";
import { HttpError } from "../utils/http-error.js";

const publicUser = user => ({ id: user.id, email: user.email });

function startSession(db, res, user) {
  res.cookie("sid", createSession(db, user.id), cookieOpts());
  res.json({ user: publicUser(user) });
}

export const register = db => async (req, res) => {
  const { email, password } = validateCredentials(req.body || {});
  if (db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) {
    throw new HttpError(409, "That email is already registered");
  }
  const result = db
    .prepare("INSERT INTO users(email,pw_hash,created_at) VALUES(?,?,?)")
    .run(email, hashPassword(password), Date.now());
  startSession(db, res, { id: Number(result.lastInsertRowid), email });
};

export const login = (db, limiter) => async (req, res) => {
  const body = req.body || {};
  const key = `${req.ip}|${String(body.email || "").toLowerCase()}`;
  limiter.check(key);
  const email = String(body.email || "").trim().toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  const ok = verifyPassword(password, user ? user.pw_hash : DUMMY) && user;
  if (!ok) {
    limiter.fail(key);
    throw new HttpError(401, "Invalid email or password");
  }
  limiter.reset(key);
  startSession(db, res, user);
};

export const logout = db => (req, res) => {
  const token = readCookie(req, "sid");
  if (token) destroySession(db, token);
  res.clearCookie("sid", { path: "/" });
  res.json({ ok: true });
};

export const me = db => (req, res) => {
  res.json({ user: userForToken(db, readCookie(req, "sid")) });
};
