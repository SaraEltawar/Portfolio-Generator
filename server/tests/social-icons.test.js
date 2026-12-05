import test from "node:test";
import assert from "node:assert/strict";
import { socialIcon } from "../src/render/social-icons.js";
import { renderPortfolioHtml } from "../src/render/render.js";

test("social platform icons follow trusted hostname or label and use safe accessible fallback", () => {
  assert.equal(socialIcon("Profile", "https://www.linkedin.com/in/example").platform, "linkedin");
  assert.equal(socialIcon("Instagram", "https://github.com/example").platform, "github");
  assert.equal(socialIcon("YouTube", "https://youtu.be/example").platform, "youtube");
  assert.equal(socialIcon("Custom", "https://example.com").platform, "website");
  assert.equal(socialIcon("constructor", "https://example.com").platform, "website");
  assert.equal(socialIcon("Custom", "https://linkedin.com.example.com").platform, "website");
  const icon = socialIcon('<img src=x onerror="x">', "https://example.com");
  assert.ok(!icon.svg.includes("onerror"));assert.ok(icon.svg.includes('aria-hidden="true"'));
  for (const theme of ["paper","midnight","studio","terminal","magazine","blueprint"]) {
    const html = renderPortfolioHtml({ name: "Sample", theme, links: [{ label: "LinkedIn", url: "https://linkedin.com" }] });
    assert.ok(html.includes('aria-label="LinkedIn" title="LinkedIn"'));
    assert.ok(html.includes('class="links social-links"'));assert.ok(html.includes('<svg viewBox='));
    assert.ok(!html.includes('>LinkedIn</a>'));assert.ok(html.includes('max-height:150px'));assert.ok(html.includes('max-height:128px'));
  }
});
