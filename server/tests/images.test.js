import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";
import { openDb } from "../src/db/index.js";
import { imageSource } from "../src/render/images.js";

// Small JPEG marker fixture for validation tests. Browser decoding is tested separately.
const fixture = (width = 10) => {
  const b = Buffer.from([255,216,255,192,0,17,8,0,10,width >> 8,width & 255,3,1,17,0,2,17,0,3,17,0,255,217]);
  return "data:image/jpeg;base64," + b.toString("base64");
};
test("image validator bounds formats, payload, dimensions and remote sources", () => {
  assert.equal(imageSource(fixture()), fixture());
  for (const v of ["data:image/svg+xml;base64,PHN2Zz4=", "javascript:alert(1)", "data:image/jpeg;base64,invalid!", "data:image/jpeg;base64," + "a".repeat(140000), fixture(1201), "data:text/html;base64,PHNjcmlwdD4=", "https://example.com/project.jpg"]) assert.throws(() => imageSource(v));
  assert.equal(imageSource("https://example.com/avatar.jpg", "Avatar", true), "https://example.com/avatar.jpg");
});

test("images save, reopen, update, remove and export across all six themes; old records still work", async () => {
  const db = openDb(":memory:");
  const app = createApp({ db });
  const server = await new Promise(r => { const s = app.listen(0, () => r(s)); });
  try {
    const base = `http://localhost:${server.address().port}`;
    let cookie = "";
    const call = async (method, path, data) => {
      const r = await fetch(base + path, { method, headers: { "Content-Type": "application/json", Cookie: cookie }, body: data ? JSON.stringify(data) : undefined });
      if (r.headers.get("set-cookie")) cookie = r.headers.get("set-cookie").split(";")[0];
      return r;
    };
    await call("POST", "/api/auth/register", { email: "images@example.com", password: "test-only-passphrase" });
    const old = await (await call("POST", "/api/portfolios", { name: "Old record", projects: [{ name: "No image" }] })).json();
    assert.equal(old.data.avatar, ""); assert.equal(old.data.projects[0].image, "");
    const p = { name: "Sample Person", avatar: fixture(), projects: [{ name: "Example Project", image: fixture() }] };
    const made = await (await call("POST", "/api/portfolios", p)).json();
    const reopened = await (await call("GET", `/api/portfolios/${made.id}`)).json();
    assert.equal(reopened.data.avatar, p.avatar); assert.equal(reopened.data.projects[0].image, p.avatar);
    for (const theme of ["paper","midnight","studio","terminal","magazine","blueprint"]) {
      const response = await call("POST", "/api/export", { ...p, theme });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`data-theme="${theme}"`));
      assert.equal((html.match(/src="data:image\/jpeg;base64,/g) || []).length, 2);
    }
    for (const path of ["/api/export", "/api/portfolios"]) assert.equal((await call("POST", path, { ...p, projects: [{ image: "data:image/svg+xml;base64,PHN2Zz4=" }] })).status, 400);
    const removed = await (await call("PUT", `/api/portfolios/${made.id}`, { ...p, avatar: "", projects: [{ name: "Example Project", image: "" }] })).json();
    assert.equal(removed.data.avatar, ""); assert.equal(removed.data.projects[0].image, "");
    const huge = await call("POST", "/api/export", { name: "x", bio: "x".repeat(4 * 1024 * 1024) });
    assert.equal(huge.status, 413); assert.match((await huge.json()).error, /too large/);
  } finally { server.closeAllConnections(); await new Promise(r => server.close(r)); db.close(); }
});
