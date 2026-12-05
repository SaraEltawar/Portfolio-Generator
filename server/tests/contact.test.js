import test from "node:test";
import assert from "node:assert/strict";
import { cleanPortfolio } from "../src/services/portfolio.service.js";
import { renderPortfolioHtml } from "../src/render/render.js";
import { openDb } from "../src/db/index.js";
import { portfolioStore } from "../src/services/portfolio.service.js";

test("optional per-portfolio contacts and social links survive storage; legacy records remain valid", () => {
  const db = openDb(":memory:");
  try {
    db.prepare("INSERT INTO users(email,pw_hash,created_at) VALUES(?,?,?)").run("test@example.invalid", "fixture", 0);
    const store = portfolioStore(db);
    const data = cleanPortfolio({ name: "Sample Person", links: [{ label: "LinkedIn", url: "https://example.com/profile" }], contact: { email: "hello@example.com", phone: "+0 (000) 000-000", location: "Example City", message: "Contact note" } });
    const one = store.create(1, data), two = store.create(1, cleanPortfolio({ name: "Another profile" }));
    assert.deepEqual(store.get(1, one.id).data.contact, data.contact);
    assert.deepEqual(store.get(1, one.id).data.links, data.links);
    assert.equal(store.get(1, two.id).data.contact.email, "");
    store.update(1, one.id, cleanPortfolio({ name: "Sample Person" }));
    assert.equal(store.get(1, one.id).data.links.length, 0);
    assert.equal(store.get(1, one.id).data.contact.phone, "");
  } finally { db.close(); }
});

test("contacts validate fields, escape text and hide the empty section in every theme", () => {
  for (const contact of [{ email: "x@example.com?subject=bad" }, { email: "x@example.com\r\nBcc:other@example.com" }, { phone: "javascript:1" }, { phone: "+1+2" }, { location: "x".repeat(151) }, []]) assert.throws(() => cleanPortfolio({ name: "A", contact }));
  const p = cleanPortfolio({ name: "A", contact: { email: "hello@example.com", phone: "+0 (000) 000-000", location: '<img src=x onerror="x">', message: "<script>not code</script>" }, links: [{ label: "<script>link</script>", url: "https://example.com/?a=1&b=2" }, { label: "Unsafe", url: "javascript:alert(1)" }] });
  for (const theme of ["paper","midnight","studio","terminal","magazine","blueprint"]) {
    const html = renderPortfolioHtml({ ...p, theme });
    assert.ok(html.includes("<h2>Contact</h2>"));assert.ok(html.includes('href="mailto:hello%40example.com"'));assert.ok(html.includes('href="tel:+0000000000"'));
    assert.ok(!html.includes("<script>not code"));assert.ok(!html.includes("javascript:"));assert.ok(html.includes("&lt;img"));
    assert.ok(!renderPortfolioHtml(cleanPortfolio({ name: "A", theme })).includes("<h2>Contact</h2>"));
  }
});
