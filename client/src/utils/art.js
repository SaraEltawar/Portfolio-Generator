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
  } else if (theme === "terminal") {
    const chars = "01<>/{}$#"; 
    for (let row = 0; row < 8; row++) {
      let x = 20 + r() * 40;
      const wds = 2 + Math.floor(r() * 4);
      for (let wds_i = 0; wds_i < wds; wds_i++) {
        const wpx = 30 + r() * 90;
        g += `<rect x="${n(x)}" y="${n(18 + row * 22)}" width="${n(wpx)}" height="8" rx="2" fill="${r() < 0.25 ? "var(--accent)" : "var(--line)"}" opacity="${n(0.5 + r() * 0.5)}"/>`;
        x += wpx + 14 + r() * 20;
        if (x > W - 80) break;
      }
    }
    g += `<rect class="tw" x="${n(60 + r() * 600)}" y="${n(40 + r() * 120)}" width="12" height="18" fill="var(--accent)"/>`;
    for (let i = 0; i < 10; i++) g += `<text x="${n(r() * (W - 30))}" y="${n(15 + r() * 180)}" font-family="monospace" font-size="11" fill="var(--muted)" opacity=".5">${chars[Math.floor(r() * chars.length)]}</text>`;
  } else if (theme === "magazine") {
    for (let i = 1; i < 12; i++) g += `<line x1="${n(i * (W / 12))}" x2="${n(i * (W / 12))}" y1="0" y2="${H}" stroke="var(--line)" stroke-width="1"/>`;
    const ax = 620 + r() * 120;
    g += `<circle cx="${n(ax)}" cy="100" r="${n(70 + r() * 20)}" fill="var(--accent)" opacity=".92"/>`;
    g += `<text x="${n(ax)}" y="${n(128 + r() * 8)}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="96" fill="var(--paper)">&amp;</text>`;
    g += `<line x1="300" x2="${n(440 + r() * 100)}" y1="52" y2="52" stroke="var(--ink)" stroke-width="3"/><line x1="300" x2="${n(360 + r() * 80)}" y1="68" y2="68" stroke="var(--ink)" stroke-width="1.5"/>`;
    g += `<text x="300" y="150" font-family="Georgia,serif" font-style="italic" font-size="26" fill="var(--ink)">Issue No. ${1 + Math.floor(r() * 40)}</text>`;
  } else if (theme === "blueprint") {
    for (let i = 1; i < 22; i++) g += `<line x1="${n(i * 40)}" x2="${n(i * 40)}" y1="0" y2="${H}" stroke="var(--line)" stroke-width="0.6" opacity=".6"/>`;
    for (let i = 1; i < 5; i++) g += `<line x1="0" x2="${W}" y1="${n(i * 40)}" y2="${n(i * 40)}" stroke="var(--line)" stroke-width="0.6" opacity=".6"/>`;
    const cx = 600 + r() * 120, cy = 90 + r() * 20, cr = 40 + r() * 20;
    g += `<g class="drift"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(cr)}" fill="none" stroke="var(--accent)" stroke-width="1.5"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(cr * 0.6)}" fill="none" stroke="var(--accent)" stroke-width="1" stroke-dasharray="4 4"/><line x1="${n(cx - cr - 14)}" x2="${n(cx + cr + 14)}" y1="${n(cy)}" y2="${n(cy)}" stroke="var(--accent)" stroke-width="0.8"/><line x1="${n(cx)}" x2="${n(cx)}" y1="${n(cy - cr - 14)}" y2="${n(cy + cr + 14)}" stroke="var(--accent)" stroke-width="0.8"/></g>`;
    g += `<rect x="${n(280 + r() * 60)}" y="${n(50 + r() * 60)}" width="${n(90 + r() * 60)}" height="${n(50 + r() * 40)}" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="6 4"/>`;
    for (let i = 0; i < 14; i++) g += `<line x1="${n(i * 30 + 220)}" x2="${n(i * 30 + 220)}" y1="${H - 12}" y2="${H - (i % 5 === 0 ? 26 : 18)}" stroke="var(--ink)" stroke-width="1"/>`;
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
