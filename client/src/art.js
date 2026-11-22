// Original generated artwork (inline SVG). Seeded by the portfolio name so each one differs. No external images.
export const seedOf = s => { let h = 2166136261; for (const c of String(s || "")) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = a => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const n = x => Math.round(x * 10) / 10;
const W = 860, H = 200;

export function heroArt(theme, seedText) {
  const r = rng(seedOf(seedText)); let g = "";
  if (theme === "midnight") {
    for (let i = 0; i < 70; i++) g += `<circle class="tw" style="animation-delay:${n(r() * 4)}s" cx="${n(r() * W)}" cy="${n(r() * 140)}" r="${n(0.6 + r() * 1.3)}" fill="var(--ink)" opacity="${n(0.25 + r() * 0.6)}"/>`;
    const mx = 560 + r() * 200, my = 62 + r() * 24;
    g += `<g class="drift"><circle cx="${n(mx)}" cy="${n(my)}" r="44" fill="var(--accent)"/><circle cx="${n(mx + 20)}" cy="${n(my - 10)}" r="40" fill="var(--paper)"/></g>`;
    g += `<path d="M0 170 Q 160 ${n(110 + r() * 30)} 340 150 T 640 140 T 860 150 V200 H0Z" fill="var(--line)" opacity=".7"/><path d="M0 190 Q 220 ${n(140 + r() * 20)} 460 175 T 860 180 V200 H0Z" fill="var(--line)"/>`;
  } else if (theme === "studio") {
    const cols = ["var(--accent)", "var(--ink)", "var(--line)"]; const cw = W / 5;
    for (let i = 0; i < 5; i++) {
      const x = i * cw, c = cols[Math.floor(r() * 3)], k = Math.floor(r() * 4);
      if (k === 0) g += `<rect x="${n(x)}" y="0" width="${n(cw)}" height="${H}" fill="${c}"/>`;
      else if (k === 1) g += `<circle cx="${n(x + cw / 2)}" cy="${H / 2}" r="${n(cw / 2 - 6)}" fill="${c}"/>`;
      else if (k === 2) g += `<path d="M${n(x)} ${H} V0 A${n(cw)} ${H} 0 0 1 ${n(x + cw)} ${H}Z" fill="${c}"/>`;
      else g += `<path d="M${n(x)} ${H} L${n(x + cw)} ${H} L${n(x + cw / 2)} 10Z" fill="${c}"/>`;
    }
    g += `<g class="drift"><circle cx="${n(120 + r() * 620)}" cy="100" r="18" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/></g>`;
  } else {
    for (let i = 1; i < 8; i++) g += `<line x1="0" x2="${W}" y1="${i * 25}" y2="${i * 25}" stroke="var(--line)" stroke-width="1"/>`;
    const sx = 540 + r() * 200, sy = 90 + r() * 30;
    g += `<g class="drift">`;
    for (let k = 1; k <= 4; k++) g += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${54 + k * 26}" fill="none" stroke="var(--ink)" stroke-opacity="${n(0.28 - k * 0.05)}"/>`;
    g += `<circle cx="${n(sx)}" cy="${n(sy)}" r="54" fill="var(--accent)"/></g>`;
    g += `<path d="M0 ${n(150 + r() * 20)} C 200 ${n(110 + r() * 30)}, 420 ${n(170 + r() * 20)}, ${W} ${n(130 + r() * 30)} V200 H0Z" fill="var(--ink)" opacity=".9"/>`;
  }
  return `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect width="${W}" height="${H}" fill="var(--paper)"/>${g}</svg>`;
}

export const artCss = `.art{display:block;width:100%;height:100%}
.drift{animation:drift 9s ease-in-out infinite alternate}
.tw{animation:tw 3.2s ease-in-out infinite alternate}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-14px,8px)}}
@keyframes tw{from{opacity:.25}to{opacity:1}}`;
