import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [auth, setAuth] = useState({ register: false, email: "", password: "" });
  const [err, setErr] = useState("");

  async function submitAuth(e) {
    e.preventDefault();
    setErr("");
    try {
      if (auth.register) await signUp(auth.email, auth.password);
      else await signIn(auth.email, auth.password);
      setAuth({ register: false, email: "", password: "" });
    } catch (x) {
      setErr(x.message);
    }
  }

  return (
    <div className="auth-page">
      <form className="card-auth auth-card" onSubmit={submitAuth}>
        <h1 className="auth-brand">Portfolio Generator</h1>
        <p className="auth-sub">Sign in to save your portfolios and find them whenever you come back.</p>
        <div className="tabs">
          <button type="button" className={!auth.register ? "on" : ""} onClick={() => setAuth(a => ({ ...a, register: false }))}>Sign in</button>
          <button type="button" className={auth.register ? "on" : ""} onClick={() => setAuth(a => ({ ...a, register: true }))}>Create account</button>
        </div>
        <label>Email</label>
        <input type="email" autoComplete="email" value={auth.email} onChange={e => setAuth(a => ({ ...a, email: e.target.value }))} required />
        <label>Password<small>At least 8 characters.</small></label>
        <input type="password" autoComplete={auth.register ? "new-password" : "current-password"} value={auth.password} onChange={e => setAuth(a => ({ ...a, password: e.target.value }))} required />
        {err && <p className="err" role="alert">{err}</p>}
        <button className="primary" style={{ marginTop: "1rem" }}>{auth.register ? "Create account" : "Sign in"}</button>
        <button type="button" className="ghost wide" onClick={() => { window.location.hash = ""; }}>Back to the generator</button>
      </form>
    </div>
  );
}
