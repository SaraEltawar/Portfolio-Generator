import test from "node:test";
import assert from "node:assert";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createApp } from "../src/app.js";
import { openDb } from "../src/db/index.js";

const boot = async (db = openDb(":memory:")) => {
  const server = await new Promise(r => { const s = createApp({ db }).listen(0, () => r(s)); });
  const base = `http://localhost:${server.address().port}`;
  const client = () => {
    let cookie = "";
    const call = async (method, url, body, headers = {}) => {
      const r = await fetch(base + url, { method, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
      const sc = r.headers.get("set-cookie");
      if (sc) cookie = sc.split(";")[0];
      return { status: r.status, json: await r.json().catch(() => null), headers: r.headers, setCookie: sc };
    };
    return { call, get cookie() { return cookie; }, set cookie(v) { cookie = v; } };
  };
  return { server, db, client };
};
const creds = (email = "a@example.com", password = "correct horse") => ({ email, password });
const pf = (name = "Sara") => ({ name, title: "Dev", bio: "", theme: "midnight", skills: ["JS"], links: [], projects: [] });

test("register, session cookie flags, me, logout", async () => {
  const { server, db, client } = await boot(); const c = client();
  const r = await c.call("POST", "/api/auth/register", creds());
  assert.equal(r.status, 200);
  assert.match(r.setCookie, /HttpOnly/i); assert.match(r.setCookie, /SameSite=Lax/i);
  assert.equal((await c.call("GET", "/api/auth/me")).json.user.email, "a@example.com");
  assert.match(db.prepare("SELECT pw_hash FROM users").get().pw_hash, /^scrypt\$/);
  const old = c.cookie;
  await c.call("POST", "/api/auth/logout", {});
  const again = client(); again.cookie = old;
  assert.equal((await again.call("GET", "/api/auth/me")).json.user, null);
  server.close();
});

test("credential validation, duplicates and wrong passwords", async () => {
  const { server, client } = await boot(); const c = client();
  assert.equal((await c.call("POST", "/api/auth/register", creds("bad", "correct horse"))).status, 400);
  assert.equal((await c.call("POST", "/api/auth/register", creds("a@example.com", "short"))).status, 400);
  assert.equal((await c.call("POST", "/api/auth/register", creds())).status, 200);
  assert.equal((await client().call("POST", "/api/auth/register", creds("A@Example.com"))).status, 409);
  const other = client();
  assert.equal((await other.call("POST", "/api/auth/login", creds("a@example.com", "wrong password"))).status, 401);
  assert.equal((await other.call("POST", "/api/auth/login", creds("nobody@example.com"))).status, 401);
  assert.equal((await other.call("POST", "/api/auth/login", creds())).status, 200);
  server.close();
});

test("login attempts are rate limited", async () => {
  const { server, client } = await boot(); const c = client();
  await c.call("POST", "/api/auth/register", creds());
  let last;
  for (let i = 0; i < 11; i++) last = await client().call("POST", "/api/auth/login", creds("a@example.com", "bad password!"));
  assert.equal(last.status, 429);
  server.close();
});

test("portfolios need sign-in and are private to their owner", async () => {
  const { server, client } = await boot(); const anon = client(); const a = client(); const b = client();
  assert.equal((await anon.call("GET", "/api/portfolios")).status, 401);
  await a.call("POST", "/api/auth/register", creds("a@example.com"));
  await b.call("POST", "/api/auth/register", creds("b@example.com"));
  const made = (await a.call("POST", "/api/portfolios", pf("Alice"))).json;
  assert.equal(made.data.theme, "midnight");
  assert.equal((await a.call("GET", "/api/portfolios")).json.portfolios.length, 1);
  assert.equal((await b.call("GET", "/api/portfolios")).json.portfolios.length, 0);
  assert.equal((await b.call("GET", `/api/portfolios/${made.id}`)).status, 404);
  assert.equal((await b.call("PUT", `/api/portfolios/${made.id}`, pf("Hacked"))).status, 404);
  assert.equal((await b.call("DELETE", `/api/portfolios/${made.id}`)).status, 404);
  assert.equal((await a.call("GET", `/api/portfolios/${made.id}`)).json.data.name, "Alice");
  const upd = await a.call("PUT", `/api/portfolios/${made.id}`, pf("Alice 2"));
  assert.equal(upd.json.title, "Alice 2");
  assert.equal((await a.call("DELETE", `/api/portfolios/${made.id}`)).status, 200);
  assert.equal((await a.call("GET", "/api/portfolios")).json.portfolios.length, 0);
  server.close();
});

test("portfolio input is validated and cleaned", async () => {
  const { server, client } = await boot(); const a = client();
  await a.call("POST", "/api/auth/register", creds());
  assert.equal((await a.call("POST", "/api/portfolios", { ...pf(), name: "" })).status, 400);
  assert.equal((await a.call("POST", "/api/portfolios", { ...pf(), name: "x".repeat(101) })).status, 400);
  const r = await a.call("POST", "/api/portfolios", { ...pf(), theme: "evil", projects: [{ name: "p", url: "javascript:alert(1)" }] });
  assert.equal(r.json.data.theme, "paper"); assert.equal(r.json.data.projects[0].url, "");
  server.close();
});

test("cross-origin and non-JSON writes are rejected", async () => {
  const { server, client } = await boot(); const a = client();
  const r = await a.call("POST", "/api/auth/register", creds(), { Origin: "http://evil.example" });
  assert.equal(r.status, 403);
  const raw = await fetch(`http://localhost:${server.address().port}/api/auth/register`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: "x" });
  assert.equal(raw.status, 415);
  server.close();
});

test("data survives a server restart (file database)", async () => {
  const file = path.join(mkdtempSync(path.join(tmpdir(), "pg-")), "app.db");
  let { server, client } = await boot(openDb(file)); let c = client();
  await c.call("POST", "/api/auth/register", creds());
  await c.call("POST", "/api/portfolios", pf("Persisted"));
  const cookie = c.cookie; server.close();
  ({ server, client } = await boot(openDb(file))); c = client(); c.cookie = cookie;
  const list = (await c.call("GET", "/api/portfolios")).json.portfolios;
  assert.equal(list.length, 1); assert.equal(list[0].data.name, "Persisted");
  server.close();
});
