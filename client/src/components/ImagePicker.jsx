import { useEffect, useRef, useState } from "react";
import { prepareImage } from "../utils/images.js";

export default function ImagePicker({ value, kind, label, onChange, onBusy }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  async function choose(e) {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    setError(""); setBusy(true); onBusy(1);
    try { const image = await prepareImage(file, kind); if (alive.current) onChange(image); }
    catch (err) { if (alive.current) setError(err.message); }
    finally { if (alive.current) setBusy(false); onBusy(-1); }
  }
  return <div className="image-picker">
    <label className="image-label">{label}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose} /></label>
    <small>JPG, PNG or WebP, up to 5 MB. Optimized automatically. Transparent areas become white.</small>
    {value && <div className={"image-choice " + kind}><img src={value} alt={kind === "avatar" ? "Selected profile photo" : "Selected project image"} /><button type="button" className="ghost danger" disabled={busy} onClick={() => { onChange(""); setError(""); }}>Remove image</button></div>}
    {busy && <p className="hint" role="status">Preparing image...</p>}
    {error && <p className="image-error" role="alert">{error}</p>}
  </div>;
}
