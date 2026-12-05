export default function SocialLinksEditor({ links, onLinkChange, onAdd, onRemove }) {
  return (
    <section className="contact-editor">
      <h2 style={{ marginTop: "2rem" }}>Social media links</h2>
      <p className="hint">Optional for each portfolio. Use full https:// links.</p>
      {links.map((link, i) => (
        <div className="social-edit" key={i}>
          <label htmlFor={"social-label-" + i}>Platform / label</label>
          <input id={"social-label-" + i} placeholder="LinkedIn, GitHub, Instagram..." maxLength={50} value={link.label} onChange={e => onLinkChange(i, "label", e.target.value)} />
          <label htmlFor={"social-url-" + i}>Profile URL</label>
          <input id={"social-url-" + i} type="url" placeholder="https://..." maxLength={500} value={link.url} onChange={e => onLinkChange(i, "url", e.target.value)} />
          <button type="button" className="ghost danger" onClick={() => onRemove(i)}>Remove link</button>
        </div>
      ))}
      <button type="button" className="ghost" disabled={links.length >= 10} onClick={onAdd}>Add social link</button>
    </section>
  );
}
