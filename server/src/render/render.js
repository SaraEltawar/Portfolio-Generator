// projects-3col v2: 3 projects per row + bigger profile photo (backup in _backup_before_update/)
// wide-layout v1: the generated portfolio page fills the browser width instead of a centred 860px column.
// Added by wide-layout-update-portfolio.mjs (a backup of the previous file is in _backup_before_update/).
import { themeCss, themeName, themeLayout } from "./themes.js";
import { heroArt, artCss } from "./art.js";
import { safeImageSource } from "./images.js";
import { socialIcon } from "./social-icons.js";

// Per-layout CSS signatures: same markup and escaping, genuinely different arrangement and style.
const LAYOUT_CSS = {
  terminal: `
html[data-theme="terminal"] body{background-image:repeating-linear-gradient(0deg,#0000 0 3px,#ffffff06 3px 4px)}
html[data-theme="terminal"] main{border:1px solid var(--line);border-radius:8px;background:var(--paper);box-shadow:0 14px 40px -18px #000c;margin-top:2.5rem;padding-top:3.2rem;position:relative}
html[data-theme="terminal"] main::before{content:"\u25CF \u25CF \u25CF";position:absolute;top:.85rem;left:1.2rem;color:var(--line);font-size:.75rem;letter-spacing:.45em}
html[data-theme="terminal"] h1{font-size:clamp(1.9rem,5vw,3rem)}
html[data-theme="terminal"] h1::before{content:"$ whoami";display:block;color:var(--accent);font-size:.85rem;margin-bottom:.5rem;letter-spacing:.05em}
html[data-theme="terminal"] header{border-bottom:1px dashed var(--line)}
html[data-theme="terminal"] section h2::before{content:"## "}
html[data-theme="terminal"] .role::before{content:"> "}
html[data-theme="terminal"] .hero{border-radius:6px}
html[data-theme="terminal"] .n{font-family:var(--head)}
html[data-theme="terminal"] li:hover{transform:none}
html[data-theme="terminal"] li:hover .n{color:var(--accent)}
html[data-theme="terminal"] .avatar{border-radius:0;border:1px solid var(--line)}`,
  magazine: `
html[data-theme="magazine"] main{max-width:none}
html[data-theme="magazine"] header{grid-template-columns:1fr;border-bottom:3px double var(--ink)}
html[data-theme="magazine"] h1{font-size:clamp(3rem,9vw,5.2rem);letter-spacing:-.03em;line-height:.98}
html[data-theme="magazine"] .role{font-family:var(--head);font-style:italic;font-size:1.35rem;color:var(--ink)}
html[data-theme="magazine"] .role{display:flex;align-items:center;gap:.7rem}
html[data-theme="magazine"] .role::before{content:"";width:2.2rem;height:2px;background:var(--accent);flex:none}
html[data-theme="magazine"] .links{margin-top:1.6rem}
html[data-theme="magazine"] section{grid-template-columns:1fr 140px}
html[data-theme="magazine"] section h2{order:2;text-align:right;border-left:2px solid var(--accent);padding-left:1rem}
html[data-theme="magazine"] ol li{border-top:1px solid var(--line);padding:1.3rem 0}
html[data-theme="magazine"] .n{font-size:1.5rem;line-height:1.6}
html[data-theme="magazine"] h3{font-size:1.35rem}
html[data-theme="magazine"] .avatar{border-radius:50%;width:130px;height:130px}
@media(max-width:640px){html[data-theme="magazine"] section{grid-template-columns:1fr}html[data-theme="magazine"] section h2{order:0;text-align:left;border-left:0;border-top:2px solid var(--accent);padding:.4rem 0 0}}`,
  blueprint: `
html[data-theme="blueprint"] body{background-image:linear-gradient(color-mix(in srgb,var(--line) 32%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--line) 32%,transparent) 1px,transparent 1px);background-size:36px 36px}
html[data-theme="blueprint"] header{border:1px dashed var(--line);padding:1.6rem;align-items:center}
html[data-theme="blueprint"] h1{letter-spacing:.02em;text-transform:uppercase;font-size:clamp(1.7rem,5vw,2.7rem)}
html[data-theme="blueprint"] h1::after{content:"";display:block;height:4px;margin-top:.7rem;background:repeating-linear-gradient(90deg,var(--accent) 0 14px,transparent 14px 22px)}
html[data-theme="blueprint"] .role{font-family:ui-monospace,Consolas,monospace;text-transform:uppercase;letter-spacing:.14em;font-size:.85rem}
html[data-theme="blueprint"] section{border:1px dashed var(--line);padding:1.4rem;margin-bottom:1.1rem}
html[data-theme="blueprint"] section h2{color:var(--accent)}
html[data-theme="blueprint"] .n{font-family:ui-monospace,Consolas,monospace}
html[data-theme="blueprint"] .avatar{border-radius:0;border:1px solid var(--line)}
html[data-theme="blueprint"] .hero{border-style:dashed}`,
};
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => (/^https?:\/\//i.test(u || "") ? esc(u) : "");

export function renderPortfolioHtml(p) {
  const links = (p.links || []).filter(l => safeUrl(l.url)).map(l => { const icon = socialIcon(l.label, l.url); return `<a href="${safeUrl(l.url)}" aria-label="${esc(icon.label)}" title="${esc(icon.label)}">${icon.svg}</a>`; }).join("");
  const skills = (p.skills || []).map(esc).join(" <span aria-hidden=\"true\">/</span> ");
  const projects = (p.projects || []).map((pr, i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><div>${safeImageSource(pr.image) ? `<img class="project-image" src="${esc(safeImageSource(pr.image))}" alt="${esc(pr.name || "Project")} project image" loading="lazy">` : ""}<h3>${safeUrl(pr.url) ? `<a href="${safeUrl(pr.url)}">${esc(pr.name)}</a>` : esc(pr.name)}</h3>${pr.description ? `<p>${esc(pr.description)}</p>` : ""}${pr.tags?.length ? `<p class="tags">${pr.tags.map(esc).join(" / ")}</p>` : ""}</div></li>`).join("");
  const c = p.contact || {};
  const contact = Object.values(c).some(v => typeof v === "string" && v.trim()) ? `<section class="rv contact-section"><h2>Contact</h2><div>${c.message ? `<p class="contact-note">${esc(c.message)}</p>` : ""}<dl>${c.email ? `<dt>Email</dt><dd><a href="mailto:${esc(encodeURIComponent(c.email))}">${esc(c.email)}</a></dd>` : ""}${c.phone ? `<dt>Phone</dt><dd><a href="tel:${esc(c.phone.replace(/[^+0-9]/g, ""))}">${esc(c.phone)}</a></dd>` : ""}${c.location ? `<dt>Location</dt><dd>${esc(c.location)}</dd>` : ""}</dl></div></section>` : "";
  return `<!doctype html><html lang="en" data-theme="${themeName(p.theme)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.name)} | Portfolio</title>
<style>
:root{${themeCss(p.theme)}}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 var(--body)}
main{width:100%;max-width:none;margin:0;padding:4rem clamp(1.25rem,4vw,4.5rem) 5rem}
h1,h2,h3{font-family:var(--head);font-weight:600;letter-spacing:-.015em}
header{display:grid;grid-template-columns:1fr auto;gap:2rem;align-items:end;border-bottom:2px solid var(--ink);padding-bottom:2rem}
h1{font-size:clamp(2.4rem,7vw,4rem);line-height:1.05;margin:0}
.role{color:var(--accent);font-weight:600;margin:.6rem 0 0;font-size:1.1rem}
.avatar{width:120px;height:120px;object-fit:cover;border-radius:4px}
.project-image{display:block;width:auto;height:auto;max-width:min(100%,260px);max-height:150px;object-fit:contain;background:color-mix(in srgb,var(--line) 25%,transparent);border:1px solid var(--line);border-radius:4px;margin:0 0 .8rem}li>div{min-width:0}
dl{margin:0;display:grid;grid-template-columns:80px minmax(0,1fr);gap:.4rem 1rem}dt{color:var(--muted);font-size:.85rem}dd{margin:0;overflow-wrap:anywhere}.contact-note{margin-bottom:1rem}a{overflow-wrap:anywhere}
.links{display:flex;flex-wrap:wrap;gap:.4rem 1.5rem;margin-top:1.2rem}
a{color:var(--ink);text-decoration-color:var(--accent);text-underline-offset:3px;text-decoration-thickness:2px}
a:hover{color:var(--accent)}
section{display:grid;grid-template-columns:150px 1fr;gap:1rem 2rem;padding:2rem 0;border-bottom:1px solid var(--line)}
h2{font:600 .75rem/1.6 "Segoe UI",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.14em;color:var(--muted);margin:.3rem 0 0}
section p{margin:0}
ol{list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:2.5rem 1fr;padding:0 0 1.4rem}
li:last-child{padding-bottom:0}
.n{color:var(--accent);font:600 .85rem/2.2 var(--head)}
h3{margin:0;font-size:1.25rem}
li p{color:var(--muted);margin-top:.2rem;font-size:.97rem}
.tags{font-size:.82rem!important;margin-top:.3rem!important}
.social-links a{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;flex:none;border:1px solid var(--line);border-radius:8px;background:none;text-decoration:none;color:var(--ink)}.social-links svg{display:block;width:20px;height:20px;fill:currentColor}.social-links svg[fill="none"]{fill:none}.social-links a:hover{color:var(--accent);border-color:var(--accent);background:none}.social-links a:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
${artCss}
${LAYOUT_CSS[themeLayout(p.theme)] || ""}
.hero{height:clamp(200px,20vw,300px);border:1px solid var(--line);border-radius:4px;overflow:hidden;margin-bottom:2.5rem}
header h1,.role,.links{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}.role{animation-delay:.1s}.links{animation-delay:.2s}
.avatar{animation:pop .7s cubic-bezier(.2,.7,.2,1) .15s both}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
a{background:linear-gradient(var(--accent),var(--accent)) 0 100%/0 2px no-repeat;text-decoration:none;border-bottom:2px solid color-mix(in srgb,var(--accent) 45%,transparent);transition:background-size .3s,color .2s}
a:hover{background-size:100% 2px}
li{transition:transform .25s ease}li:hover{transform:translateX(6px)}li:hover .n{color:var(--ink)}
.js .rv{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s ease}.js .rv.in{opacity:1;transform:none}
@media print{.rv{opacity:1!important;transform:none!important}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.js .rv{opacity:1;transform:none}}
@media(max-width:820px){.project-image{max-width:min(100%,220px);max-height:128px}}
@media(max-width:640px){.hero{height:140px;margin-bottom:1.5rem}main{padding-top:2rem}header{grid-template-columns:1fr}.avatar{order:-1;width:88px;height:88px}section{grid-template-columns:1fr;gap:.5rem}}
/* projects-3col v2: 3 projects per row + bigger profile photo */
html ol.projects-grid.projects-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.5rem;align-items:stretch;margin:0;padding:0;list-style:none}
html ol.projects-grid.projects-3>li{display:flex;flex-direction:column;min-width:0;padding:1rem 1rem 1.15rem;border:1px solid var(--line);border-radius:12px;background:color-mix(in srgb,var(--paper) 91%,var(--ink))}
html ol.projects-grid.projects-3>li:hover{transform:translateY(-3px)}
html ol.projects-grid.projects-3 .n{display:block;font-size:.72rem;line-height:1;margin:0 0 .75rem}
html ol.projects-grid.projects-3 .project-image{width:100%;max-width:100%;height:auto;max-height:none;aspect-ratio:16/10;object-fit:contain;margin:0 0 .85rem}
html ol.projects-grid.projects-3 h3{font-size:1.1rem;line-height:1.3}
html ol.projects-grid.projects-3 li p{font-size:.9rem}
img.avatar{width:240px!important;height:240px!important}
@media(max-width:900px){html ol.projects-grid.projects-3{grid-template-columns:repeat(2,minmax(0,1fr))}img.avatar{width:190px!important;height:190px!important}}
@media(max-width:640px){html ol.projects-grid.projects-3{grid-template-columns:1fr;gap:1.1rem}img.avatar{width:150px!important;height:150px!important}}
</style></head><body><main>
<div class="hero" aria-hidden="true">${heroArt(themeName(p.theme), p.name)}</div>
<header><div><h1>${esc(p.name)}</h1>${p.title ? `<p class="role">${esc(p.title)}</p>` : ""}${links ? `<nav class="links social-links" aria-label="Social media links">${links}</nav>` : ""}</div>${safeImageSource(p.avatar, true) ? `<img class="avatar" src="${esc(safeImageSource(p.avatar, true))}" alt="${esc(p.name)} profile photo">` : ""}</header>
${p.bio ? `<section class="rv"><h2>About</h2><p>${esc(p.bio)}</p></section>` : ""}
${skills ? `<section class="rv"><h2>Skills / languages</h2><p>${skills}</p></section>` : ""}
${projects ? `<section class="rv"><h2>Projects</h2><ol class="projects-grid projects-3">${projects}</ol></section>` : ""}
${contact}
</main>
<script>(function(){var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;d.classList.add("js");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.05,rootMargin:"0px 0px 40px 0px"});document.querySelectorAll(".rv").forEach(function(el,i){el.style.transitionDelay=(i%4)*70+"ms";io.observe(el)});setTimeout(function(){document.querySelectorAll(".rv:not(.in)").forEach(function(el){el.classList.add("in")})},2500)})();</script></body></html>`;
}
