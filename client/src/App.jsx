import { useState, useEffect } from "react";
import { THEMES, themeName, themeCss } from "./themes.js";
import { heroArt, artCss } from "./art.js";
import ImagePicker from "./ImagePicker.jsx";
import { socialIcon } from "./social-icons.js";
const cssVars = t => Object.fromEntries(themeCss(t).split(";").map(x => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1)]; }));

const empty = { theme: "paper", name: "", title: "", bio: "", avatar: "", contact: { email: "", phone: "", location: "", message: "" }, links: [], skills: [], projects: [] };

const api = async (method, url, body) => {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Request failed");
  return j;
};

// Keeps what you type (including commas and spaces) in local text, and sends the parsed list up.
function SkillsInput({ value, onChange }) {
  const parse = t => t.split(",").map(s => s.trim()).filter(Boolean);
  const [text, setText] = useState((value || []).join(", "));
  useEffect(() => {
    if (parse(text).join("\u0001") !== (value || []).join("\u0001")) setText((value || []).join(", "));
  }, [value]);
  return <input value={text} onChange={e => { setText(e.target.value); onChange(parse(e.target.value)); }} />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [saved, setSaved] = useState([]);
  const [currentId, setCurrentId] = useState(null);
  const [note, setNote] = useState("");
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => { const f = () => setRoute(window.location.hash); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  useEffect(() => { if (user && route === "#/auth") window.location.hash = ""; }, [user, route]);
  const [auth, setAuth] = useState({ register: false, email: "", password: "" });
  const loadSaved = async () => setSaved((await api("GET", "/api/portfolios")).portfolios);
  useEffect(() => { api("GET", "/api/auth/me").then(j => { setUser(j.user); if (j.user) loadSaved(); }).catch(() => {}); }, []);
  async function submitAuth(e) {
    e.preventDefault(); setErr("");
    try {
      const j = await api("POST", auth.register ? "/api/auth/register" : "/api/auth/login", { email: auth.email, password: auth.password });
      setUser(j.user); setAuth({ register: false, email: "", password: "" }); window.location.hash = ""; await loadSaved();
    } catch (x) { setErr(x.message); }
  }
  async function signOut() { await api("POST", "/api/auth/logout", {}); setUser(null); setSaved([]); setCurrentId(null); setNote(""); }
  async function savePortfolio() {
    setErr(""); setNote("");
    if (draftError()) return;
    try {
      const res = currentId ? await api("PUT", `/api/portfolios/${currentId}`, p) : await api("POST", "/api/portfolios", p);
      setCurrentId(res.id); setNote("Saved"); await loadSaved();
    } catch (x) { setErr(x.message); }
  }
  function openSaved(item) { setP({ ...empty, ...item.data }); setCurrentId(item.id); setNote(""); setErr(""); window.scrollTo({ top: 0 }); }
  async function removeSaved(id) {
    try { await api("DELETE", `/api/portfolios/${id}`); if (id === currentId) setCurrentId(null); await loadSaved(); } catch (x) { setErr(x.message); }

  }
  const [mode, setMode] = useState("github");
  const [username, setUsername] = useState("");
  const [p, setP] = useState(empty);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageJobs, setImageJobs] = useState(0);
  const imageBusy = delta => setImageJobs(n => Math.max(0, n + delta));
  const set = (k, v) => setP(o => ({ ...o, [k]: v }));
  const setContact = (key, value) => setP(o => ({ ...o, contact: { ...(o.contact || {}), [key]: value } }));
  const setLink = (i, key, value) => setP(o => ({ ...o, links: o.links.map((l, j) => j === i ? { ...l, [key]: value } : l) }));
  const visibleLinks = p.links.filter(l => { try { return ["http:", "https:"].includes(new URL(l.url).protocol); } catch { return false; } });
  const contact = p.contact || {};
  const hasContact = Object.values(contact).some(v => typeof v === "string" && v.trim());
  function draftError() {
    if (p.links.some(l => l.url && !visibleLinks.includes(l))) { setErr("Social links must be full http:// or https:// URLs."); return true; }
    return false;
  }

  async function loadGithub(e) {
    e.preventDefault(); setErr(""); setLoading(true);
    try {
      const r = await fetch(`/api/github/${encodeURIComponent(username.trim())}`);
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Failed");
      setP(o => ({ ...j, theme: o.theme })); setCurrentId(null);
    } catch (x) { setErr(x.message); } finally { setLoading(false); }
  }

  async function exportHtml() {
    setErr("");
    if (draftError()) return;
    try {
    const r = await fetch("/api/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
    if (!r.ok) return setErr((await r.json()).error || "Export failed");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await r.blob()); a.download = "portfolio.html"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch { setErr("Could not download. Check the server and try again."); }
  }

  const updProj = (i, k, v) => setP(o => ({ ...o, projects: o.projects.map((x, j) => (j === i ? { ...x, [k]: v } : x)) }));

  if (!user && route === "#/auth") {
    return (
      <div className="auth-page">
        <form className="card-auth auth-card" onSubmit={submitAuth}>
          <h1 className="auth-brand">Portfolio Generator</h1>
          <p className="auth-sub">Sign in to save your portfolios and find them whenever you come back.</p>
          <div className="tabs"><button type="button" className={!auth.register ? "on" : ""} onClick={() => setAuth(a => ({ ...a, register: false }))}>Sign in</button><button type="button" className={auth.register ? "on" : ""} onClick={() => setAuth(a => ({ ...a, register: true }))}>Create account</button></div>
          <label>Email</label><input type="email" autoComplete="email" value={auth.email} onChange={e => setAuth(a => ({ ...a, email: e.target.value }))} required />
          <label>Password<small>At least 8 characters.</small></label><input type="password" autoComplete={auth.register ? "new-password" : "current-password"} value={auth.password} onChange={e => setAuth(a => ({ ...a, password: e.target.value }))} required />
          {err && <p className="err" role="alert">{err}</p>}
          <button className="primary" style={{ marginTop: "1rem" }}>{auth.register ? "Create account" : "Sign in"}</button>
          <button type="button" className="ghost wide" onClick={() => { window.location.hash = ""; }}>Back to the generator</button>
        </form>
      </div>
    );
  }

  return (
    <div className="wrap">
      <style>{artCss}</style>
      <header className="top">
        <h1>Portfolio Generator</h1>
        <p>Start from a public GitHub profile or type your details. Edit anything, then download a single page you can host anywhere.</p>
        <div className="acct">
          {user ? <><span>{user.email}</span><button className="ghost" onClick={signOut}>Sign out</button></> : <button className="ghost" onClick={() => { window.location.hash = "#/auth"; }}>Sign in</button>}
        </div>
      </header>
      <div className="tabs">
        <button className={mode === "github" ? "on" : ""} onClick={() => setMode("github")}>From GitHub</button>
        <button className={mode === "manual" ? "on" : ""} onClick={() => setMode("manual")}>Manual</button>
      </div>
      {mode === "github" && (
        <form className="import" onSubmit={loadGithub}>
          <input placeholder="GitHub username (public data only)" value={username} onChange={e => setUsername(e.target.value)} required />
          <button className="primary" disabled={loading || imageJobs > 0}>{loading ? "Loading..." : "Generate"}</button>
        </form>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="grid">
        <div className="form">
          <h2>Theme</h2>
          <div className="themes" role="radiogroup" aria-label="Theme">
            {Object.entries(THEMES).map(([key, t]) => (
              <button key={key} role="radio" aria-checked={themeName(p.theme) === key} className={"theme" + (themeName(p.theme) === key ? " on" : "")} onClick={() => set("theme", key)}>
                <span className="thumb" style={cssVars(key)} dangerouslySetInnerHTML={{ __html: heroArt(key, p.name || "Preview") }} /><span>{t.label}</span>
              </button>
            ))}
          </div>
          <h2 style={{ marginTop: "2rem" }}>Details</h2>
          <ImagePicker value={p.avatar} kind="avatar" label="Profile photo" onChange={v => set("avatar", v)} onBusy={imageBusy} />
          <label>Name</label><input value={p.name} onChange={e => set("name", e.target.value)} />
          <label>Title</label><input value={p.title} onChange={e => set("title", e.target.value)} />
          <label>Bio</label><textarea rows={4} value={p.bio} onChange={e => set("bio", e.target.value)} />
          <label>Skills / languages<small>Comma separated. A GitHub import fills this from repo languages, which says nothing about proficiency.</small></label>
          <SkillsInput value={p.skills} onChange={v => set("skills", v)} />
          <section className="contact-editor"><h2 style={{ marginTop: "2rem" }}>Social media links</h2>
          <p className="hint">Optional for each portfolio. Use full https:// links.</p>
          {p.links.map((link, i) => <div className="social-edit" key={i}>
            <label htmlFor={"social-label-" + i}>Platform / label</label><input id={"social-label-" + i} placeholder="LinkedIn, GitHub, Instagram..." maxLength={50} value={link.label} onChange={e => setLink(i, "label", e.target.value)} />
            <label htmlFor={"social-url-" + i}>Profile URL</label><input id={"social-url-" + i} type="url" placeholder="https://..." maxLength={500} value={link.url} onChange={e => setLink(i, "url", e.target.value)} />
            <button type="button" className="ghost danger" onClick={() => set("links", p.links.filter((_, j) => j !== i))}>Remove link</button>
          </div>)}
          <button type="button" className="ghost" disabled={p.links.length >= 10} onClick={() => set("links", [...p.links, { label: "", url: "" }])}>Add social link</button>
          <h2 style={{ marginTop: "2rem" }}>Contact details</h2>
          <p className="hint">Optional. Only filled details appear in the Contact section. Email and phone links open the viewer's own apps, no messages are sent by this site.</p>
          <label htmlFor="contact-email">Contact email</label><input id="contact-email" type="email" maxLength={254} placeholder="you@example.com" value={contact.email || ""} onChange={e => setContact("email", e.target.value)} />
          <label htmlFor="contact-phone">Phone</label><input id="contact-phone" type="tel" maxLength={40} placeholder="+20 ..." value={contact.phone || ""} onChange={e => setContact("phone", e.target.value)} />
          <label htmlFor="contact-location">Location</label><input id="contact-location" maxLength={150} placeholder="City, country" value={contact.location || ""} onChange={e => setContact("location", e.target.value)} />
          <label htmlFor="contact-message">Short contact note</label><textarea id="contact-message" rows={2} maxLength={500} placeholder="How would you like people to contact you?" value={contact.message || ""} onChange={e => setContact("message", e.target.value)} />
          </section>
          <h2 style={{ marginTop: "2rem" }}>Projects</h2>
          {p.projects.map((pr, i) => (
            <div className="proj" key={i}>
              <ImagePicker value={pr.image || ""} kind="project" label={"Project image " + (i + 1)} onChange={v => updProj(i, "image", v)} onBusy={imageBusy} />
              <input placeholder="Name" value={pr.name} onChange={e => updProj(i, "name", e.target.value)} />
              <input placeholder="URL" value={pr.url || ""} onChange={e => updProj(i, "url", e.target.value)} />
              <textarea rows={2} placeholder="Description" value={pr.description} onChange={e => updProj(i, "description", e.target.value)} />
              <div><button className="ghost danger" disabled={imageJobs > 0} onClick={() => set("projects", p.projects.filter((_, j) => j !== i))}>Remove</button></div>
            </div>
          ))}
          <button className="ghost" disabled={imageJobs > 0 || p.projects.length >= 20} onClick={() => set("projects", [...p.projects, { name: "", description: "", url: "", image: "", tags: [] }])}>Add project</button>
        </div>
        <aside className="sheet" data-theme={themeName(p.theme)} style={cssVars(p.theme)}>
          <div className="sheet-art" key={"a" + themeName(p.theme) + p.name} dangerouslySetInnerHTML={{ __html: heroArt(themeName(p.theme), p.name || "Preview") }} />
          <div className="sheet-body" key={themeName(p.theme)}>
          <p className="sheet-label">Preview</p>
          {p.avatar && <img className="avatar" src={p.avatar} alt={p.name ? "Profile photo of " + p.name : "Profile photo"} />}
          <h2>{p.name || "Your name"}</h2>
          <p className="role">{p.title || "Your title"}</p>
          {visibleLinks.length > 0 && <nav className="social-links" aria-label="Social media links">{visibleLinks.map((l, i) => { const icon = socialIcon(l.label, l.url); return <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={icon.label} title={icon.label} dangerouslySetInnerHTML={{ __html: icon.svg }} />; })}</nav>}
          {p.bio && <p>{p.bio}</p>}
          {p.skills.length > 0 && <p className="langs">{p.skills.join(" / ")}</p>}
          {p.projects.map((pr, i) => <div className="pitem" key={i}>{pr.image && <img className="project-image" src={pr.image} alt={pr.name ? pr.name + " project image" : "Project image"} />}<b>{pr.name || "Untitled"}</b>{pr.description && <p>{pr.description}</p>}</div>)}
          {hasContact && <section className="contact-section"><h3>Contact</h3>{contact.message && <p>{contact.message}</p>}<dl>
            {contact.email && <><dt>Email</dt><dd><a href={"mailto:" + encodeURIComponent(contact.email)}>{contact.email}</a></dd></>}
            {contact.phone && <><dt>Phone</dt><dd><a href={"tel:" + contact.phone.replace(/[^+0-9]/g, "")}>{contact.phone}</a></dd></>}
            {contact.location && <><dt>Location</dt><dd>{contact.location}</dd></>}
          </dl></section>}
          <button className="primary" onClick={exportHtml} disabled={!p.name.trim() || imageJobs > 0}>Download portfolio.html</button>
          {user ? <button className="ghost wide" onClick={savePortfolio} disabled={!p.name.trim() || imageJobs > 0}>{currentId ? "Save changes" : "Save to my portfolios"}</button> : <p className="hint">Sign in to save portfolios to your account.</p>}
          {note && <p className="hint" role="status">{note}</p>}
          </div>
        </aside>
      </div>
      {user && (
        <section className="saved">
          <h2>My portfolios</h2>
          {saved.length === 0 && <p className="hint">Nothing saved yet.</p>}
          {saved.map(it => (
            <div className="saved-row" key={it.id}>
              <div><b>{it.title}</b><small>{THEMES[themeName(it.data.theme)].label} theme, updated {new Date(it.updatedAt).toLocaleString()}</small></div>
              <div><button className="ghost" disabled={imageJobs > 0} onClick={() => openSaved(it)}>Open</button> <button className="ghost danger" onClick={() => { if (window.confirm("Delete this portfolio?")) removeSaved(it.id); }}>Delete</button></div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
