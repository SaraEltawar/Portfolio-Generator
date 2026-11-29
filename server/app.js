import express from "express";
import { fetchGithubPortfolio, HttpError } from "./github.js";
import { renderPortfolioHtml } from "./render.js";
import { openDb } from "./db.js";
import { cookieOpts, createSession, destroySession, hashPassword, makeLimiter, readCookie, userForToken, validateCredentials, verifyPassword, DUMMY } from "./auth.js";
import { cleanPortfolio, portfolioStore } from "./portfolios.js";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const CLIENT_DIST = process.env.CLIENT_DIST || resolve(dirname(fileURLToPath(import.meta.url)), "..", "client", "dist");

const DEV_ORIGINS = new Set(["http://localhost:5173", "http://127.0.0.1:5173", ...(process.env.ALLOWED_ORIGINS || "").split(",").filter(Boolean)]);

export function createApp({ fetchImpl = fetch, db = openDb() } = {}) {
  const app = express();
  const store = portfolioStore(db);
  const limiter = makeLimiter();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4mb" }));
  app.use((err, req, res, next) => {
    if (err?.type === "entity.too.large") return res.status(413).json({ error: "Portfolio is too large. Remove some images and try again." });
    if (err instanceof SyntaxError && "body" in err) return res.status(400).json({ error: "Invalid JSON" });
    next(err);
  });

  // Mutating requests with a body must be JSON and, when a browser sends Origin, same-origin.
  app.use((req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin) { try { if (!DEV_ORIGINS.has(origin) && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: "Cross-origin request blocked" }); } catch { return res.status(403).json({ error: "Bad origin" }); } }
    if (Number(req.headers["content-length"] || 0) > 0 && !req.is("application/json")) return res.status(415).json({ error: "JSON required" });
    next();
  });

  const wrap = fn => async (req, res) => {
    try { await fn(req, res); }
    catch (e) { res.status(e instanceof HttpError ? e.status : 500).json({ error: e instanceof HttpError ? e.message : "Server error" }); }
  };
  const requireUser = (req, res, next) => {
    const u = userForToken(db, readCookie(req, "sid"));
    if (!u) return res.status(401).json({ error: "Sign in required" });
    req.user = u; next();
  };
  const idParam = req => { const n = Number(req.params.id); if (!Number.isInteger(n) || n < 1) throw new HttpError(404, "Not found"); return n; };

  app.get("/api/github/:username", wrap(async (req, res) => { res.json(await fetchGithubPortfolio(req.params.username, fetchImpl)); }));

  app.post("/api/export", wrap(async (req, res) => {
    const p = cleanPortfolio(req.body);
    res.type("html").set("Content-Disposition", 'attachment; filename="portfolio.html"').send(renderPortfolioHtml(p));
  }));

  // --- accounts ---
  const startSession = (res, user) => { res.cookie("sid", createSession(db, user.id), cookieOpts()); res.json({ user: { id: user.id, email: user.email } }); };
  app.post("/api/auth/register", wrap(async (req, res) => {
    const { email, password } = validateCredentials(req.body || {});
    if (db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) throw new HttpError(409, "That email is already registered");
    const r = db.prepare("INSERT INTO users(email,pw_hash,created_at) VALUES(?,?,?)").run(email, hashPassword(password), Date.now());
    startSession(res, { id: Number(r.lastInsertRowid), email });
  }));
  app.post("/api/auth/login", wrap(async (req, res) => {
    const body = req.body || {};
    const key = `${req.ip}|${String(body.email || "").toLowerCase()}`;
    limiter.check(key);
    const email = String(body.email || "").trim().toLowerCase(); const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
    const u = db.prepare("SELECT * FROM users WHERE email=?").get(email);
    const ok = verifyPassword(password, u ? u.pw_hash : DUMMY) && u;
    if (!ok) { limiter.fail(key); throw new HttpError(401, "Invalid email or password"); }
    limiter.reset(key);
    startSession(res, u);
  }));
  app.post("/api/auth/logout", (req, res) => {
    const t = readCookie(req, "sid"); if (t) destroySession(db, t);
    res.clearCookie("sid", { path: "/" }); res.json({ ok: true });
  });
  app.get("/api/auth/me", (req, res) => res.json({ user: userForToken(db, readCookie(req, "sid")) }));

  // --- saved portfolios (always scoped to the signed-in user) ---
  app.get("/api/portfolios", requireUser, (req, res) => res.json({ portfolios: store.list(req.user.id) }));
  app.post("/api/portfolios", requireUser, wrap(async (req, res) => { res.status(201).json(store.create(req.user.id, cleanPortfolio(req.body))); }));
  app.get("/api/portfolios/:id", requireUser, wrap(async (req, res) => { const p = store.get(req.user.id, idParam(req)); if (!p) throw new HttpError(404, "Not found"); res.json(p); }));
  app.put("/api/portfolios/:id", requireUser, wrap(async (req, res) => { const p = store.update(req.user.id, idParam(req), cleanPortfolio(req.body)); if (!p) throw new HttpError(404, "Not found"); res.json(p); }));
  app.delete("/api/portfolios/:id", requireUser, wrap(async (req, res) => { if (!store.remove(req.user.id, idParam(req))) throw new HttpError(404, "Not found"); res.json({ ok: true }); }));
  // Optional: serve the built client for single-service deployment (no effect while client/dist does not exist).
  if (existsSync(join(CLIENT_DIST, "index.html"))) {
    app.use(express.static(CLIENT_DIST));
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      if (req.path.startsWith("/api/")) return next();
      res.sendFile(join(CLIENT_DIST, "index.html"));
    });
  }
  return app;
}
