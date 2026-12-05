import { THEMES, themeName } from "../data/themes.js";

export default function SavedPortfolios({ saved, imageJobs, onOpen, onDelete }) {
  return (
    <section className="saved">
      <h2>My portfolios</h2>
      {saved.length === 0 && <p className="hint">Nothing saved yet.</p>}
      {saved.map(item => (
        <div className="saved-row" key={item.id}>
          <div>
            <b>{item.title}</b>
            <small>{THEMES[themeName(item.data.theme)].label} theme, updated {new Date(item.updatedAt).toLocaleString()}</small>
          </div>
          <div>
            <button className="ghost" disabled={imageJobs > 0} onClick={() => onOpen(item)}>Open</button>{" "}
            <button className="ghost danger" onClick={() => { if (window.confirm("Delete this portfolio?")) onDelete(item.id); }}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
