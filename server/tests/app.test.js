import test from "node:test";
import assert from "node:assert";
import { createApp } from "../src/app.js";
import { openDb } from "../src/db/index.js";

const fake = async url => {
  if (url.endsWith("/users/sara")) return { ok: true, status: 200, json: async () => ({ login: "sara", name: "Sara", bio: "Hi", avatar_url: "https://x/a.png", html_url: "https://github.com/sara", blog: "" }) };
  if (url.includes("/users/sara/repos")) return { ok: true, status: 200, json: async () => [{ name: "a", fork: false, archived: false, stargazers_count: 3, language: "JavaScript", html_url: "https://github.com/sara/a", description: "d", topics: [] }, { name: "f", fork: true }] };
  return { ok: false, status: 404 };
};
const start = () => new Promise(r => { const s = createApp({ fetchImpl: fake, db: openDb(":memory:") }).listen(0, () => r(s)); });

test("github profile maps to portfolio and skips forks", async () => {
  const s = await start(); const b = `http://localhost:${s.address().port}`;
  const j = await (await fetch(`${b}/api/github/sara`)).json();
  assert.equal(j.projects.length, 1); assert.deepEqual(j.skills, ["JavaScript"]);
  assert.equal((await fetch(`${b}/api/github/nobody`)).status, 404);
  assert.equal((await fetch(`${b}/api/github/bad_name!`)).status, 400);
  s.close();
});
test("export applies a known theme and ignores unknown ones", async () => {
  const s = await start(); const b = `http://localhost:${s.address().port}`;
  const post = body => fetch(`${b}/api/export`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.text());
  assert.ok((await post({ name: "A", theme: "midnight" })).includes('data-theme="midnight"'));
  assert.ok((await post({ name: "A", theme: "x\"><script>" })).includes('data-theme="paper"'));
  s.close();
});
test("export escapes HTML and requires name", async () => {
  const s = await start(); const b = `http://localhost:${s.address().port}`;
  const post = body => fetch(`${b}/api/export`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const r = await post({ name: "<script>x</script>", links: [{ label: "bad", url: "javascript:alert(1)" }] });
  const t = await r.text();
  assert.ok(!t.includes("<script>x")); assert.ok(!t.includes("javascript:"));
  assert.equal((await post({})).status, 400);
  s.close();
});
