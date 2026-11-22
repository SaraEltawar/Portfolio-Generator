import { themeCss, themeName } from "./themes.js";
import { heroArt, artCss } from "./art.js";
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => (/^https?:\/\//i.test(u || "") ? esc(u) : "");

export function renderPortfolioHtml(p) {
  const links = (p.links || []).filter(l => safeUrl(l.url)).map(l => `<a href="${safeUrl(l.url)}">${esc(l.label || l.url)}</a>`).join("");
  const skills = (p.skills || []).map(esc).join(" <span aria-hidden=\"true\">/</span> ");
  const projects = (p.projects || []).map((pr, i) => `<li><span class="n">${String(i + 1).padStart(2, "0")}</span><div><h3>${safeUrl(pr.url) ? `<a href="${safeUrl(pr.url)}">${esc(pr.name)}</a>` : esc(pr.name)}</h3>${pr.description ? `<p>${esc(pr.description)}</p>` : ""}${pr.tags?.length ? `<p class="tags">${pr.tags.map(esc).join(" / ")}</p>` : ""}</div></li>`).join("");
  return `<!doctype html><html lang="en" data-theme="${themeName(p.theme)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.name)} | Portfolio</title>
<style>
:root{${themeCss(p.theme)}}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.6 "Segoe UI",system-ui,-apple-system,sans-serif}
main{max-width:860px;margin:0 auto;padding:4rem 1.5rem 5rem}
h1,h2,h3{font-family:var(--head);font-weight:600;letter-spacing:-.015em}
header{display:grid;grid-template-columns:1fr auto;gap:2rem;align-items:end;border-bottom:2px solid var(--ink);padding-bottom:2rem}
h1{font-size:clamp(2.4rem,7vw,4rem);line-height:1.05;margin:0}
.role{color:var(--accent);font-weight:600;margin:.6rem 0 0;font-size:1.1rem}
.avatar{width:120px;height:120px;object-fit:cover;border-radius:4px}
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
${artCss}
.hero{height:200px;border:1px solid var(--line);border-radius:4px;overflow:hidden;margin-bottom:2.5rem}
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
@media(max-width:640px){.hero{height:140px;margin-bottom:1.5rem}main{padding-top:2rem}header{grid-template-columns:1fr}.avatar{order:-1;width:88px;height:88px}section{grid-template-columns:1fr;gap:.5rem}}
</style></head><body><main>
<div class="hero" aria-hidden="true">${heroArt(themeName(p.theme), p.name)}</div>
<header><div><h1>${esc(p.name)}</h1>${p.title ? `<p class="role">${esc(p.title)}</p>` : ""}${links ? `<div class="links">${links}</div>` : ""}</div>${safeUrl(p.avatar) ? `<img class="avatar" src="${safeUrl(p.avatar)}" alt="">` : ""}</header>
${p.bio ? `<section class="rv"><h2>About</h2><p>${esc(p.bio)}</p></section>` : ""}
${skills ? `<section class="rv"><h2>Skills / languages</h2><p>${skills}</p></section>` : ""}
${projects ? `<section class="rv"><h2>Projects</h2><ol>${projects}</ol></section>` : ""}
</main>
<script>(function(){var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;d.classList.add("js");var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});document.querySelectorAll(".rv").forEach(function(el,i){el.style.transitionDelay=(i%4)*70+"ms";io.observe(el)})})();</script></body></html>`;
}
