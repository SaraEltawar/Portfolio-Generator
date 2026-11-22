import { useState, useEffect } from "react";
import { THEMES, themeName, themeCss } from "./themes.js";
import { heroArt, artCss } from "./art.js";
const cssVars = t => Object.fromEntries(themeCss(t).split(";").map(x => { const i = x.indexOf(":"); return [x.slice(0, i), x.slice(i + 1)]; }));

const empty = { theme: "paper", name: "", title: "", bio: "", avatar: "", links: [], skills: [], projects: [] };

const api = async (method, url, body) => {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Request failed");
  return j;
};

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
  const set = (k, v) => setP(o => ({ ...o, [k]: v }));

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
    const r = await fetch("/api/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
    if (!r.ok) return setErr((await r.json()).error || "Export failed");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await r.blob()); a.download = "portfolio.html"; a.click();
  }

  const updProj = (i, k, v) => set("projects", p.projects.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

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
          <button className="primary" disabled={loading}>{loading ? "Loading..." : "Generate"}</button>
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
          <label>Name</label><input value={p.name} onChange={e => set("name", e.target.value)} />
          <label>Title</label><input value={p.title} onChange={e => set("title", e.target.value)} />
          <label>Bio</label><textarea rows={4} value={p.bio} onChange={e => set("bio", e.target.value)} />
          <label>Skills / languages<small>Comma separated. A GitHub import fills this from repo languages, which says nothing about proficiency.</small></label>
          <input value={p.skills.join(", ")} onChange={e => set("skills", e.target.value.split(",").map(s => s.trim()).filter(Boolean))} />
          <label>Links<small>One per line, as label|url</small></label>
          <textarea rows={3} value={p.links.map(l => `${l.label}|${l.url}`).join("\n")}
            onChange={e => set("links", e.target.value.split("\n").filter(Boolean).map(l => { const [label, ...u] = l.split("|"); return { label, url: u.join("|") }; }))} />
          <h2 style={{ marginTop: "2rem" }}>Projects</h2>
          {p.projects.map((pr, i) => (
            <div className="proj" key={i}>
              <input placeholder="Name" value={pr.name} onChange={e => updProj(i, "name", e.target.value)} />
              <input placeholder="URL" value={pr.url || ""} onChange={e => updProj(i, "url", e.target.value)} />
              <textarea rows={2} placeholder="Description" value={pr.description} onChange={e => updProj(i, "description", e.target.value)} />
              <div><button className="ghost danger" onClick={() => set("projects", p.projects.filter((_, j) => j !== i))}>Remove</button></div>
            </div>
          ))}
          <button className="ghost" onClick={() => set("projects", [...p.projects, { name: "", description: "", url: "", tags: [] }])}>Add project</button>
        </div>
        <aside className="sheet" data-theme={themeName(p.theme)} style={cssVars(p.theme)}>
          <div className="sheet-art" key={"a" + themeName(p.theme) + p.name} dangerouslySetInnerHTML={{ __html: heroArt(themeName(p.theme), p.name || "Preview") }} />
          <div className="sheet-body" key={themeName(p.theme)}>
          <p className="sheet-label">Preview</p>
          {p.avatar && <img className="avatar" src={p.avatar} alt="" />}
          <h2>{p.name || "Your name"}</h2>
          <p className="role">{p.title || "Your title"}</p>
          {p.bio && <p>{p.bio}</p>}
          {p.skills.length > 0 && <p className="langs">{p.skills.join(" / ")}</p>}
          {p.projects.map((pr, i) => <div className="pitem" key={i}><b>{pr.name || "Untitled"}</b>{pr.description && <p>{pr.description}</p>}</div>)}
          <button className="primary" onClick={exportHtml} disabled={!p.name.trim()}>Download portfolio.html</button>
          {user ? <button className="ghost wide" onClick={savePortfolio} disabled={!p.name.trim()}>{currentId ? "Save changes" : "Save to my portfolios"}</button> : <p className="hint">Sign in to save portfolios to your account.</p>}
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
              <div><button className="ghost" onClick={() => openSaved(it)}>Open</button> <button className="ghost danger" onClick={() => { if (window.confirm("Delete this portfolio?")) removeSaved(it.id); }}>Delete</button></div>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
