import { themeName } from "../data/themes.js";
import { heroArt } from "../utils/art.js";
import { cssVars } from "../utils/cssVars.js";
import { socialIcon } from "../utils/social-icons.js";

export default function PortfolioPreview({ portfolio, contact, hasContact, visibleLinks, imageJobs, user, currentId, note, onExport, onSave }) {
  const theme = themeName(portfolio.theme);
  return (
    <aside className="sheet" data-theme={theme} style={cssVars(portfolio.theme)}>
      <div className="sheet-art" key={"a" + theme + portfolio.name} dangerouslySetInnerHTML={{ __html: heroArt(theme, portfolio.name || "Preview") }} />
      <div className="sheet-body" key={theme}>
        <p className="sheet-label">Preview</p>
        {portfolio.avatar && <img className="avatar" src={portfolio.avatar} alt={portfolio.name ? "Profile photo of " + portfolio.name : "Profile photo"} />}
        <h2>{portfolio.name || "Your name"}</h2>
        <p className="role">{portfolio.title || "Your title"}</p>
        {visibleLinks.length > 0 && (
          <nav className="social-links" aria-label="Social media links">
            {visibleLinks.map((link, i) => {
              const icon = socialIcon(link.label, link.url);
              return <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={icon.label} title={icon.label} dangerouslySetInnerHTML={{ __html: icon.svg }} />;
            })}
          </nav>
        )}
        {portfolio.bio && <p>{portfolio.bio}</p>}
        {portfolio.skills.length > 0 && <p className="langs">{portfolio.skills.join(" / ")}</p>}
        {portfolio.projects.map((project, i) => (
          <div className="pitem" key={i}>
            {project.image && <img className="project-image" src={project.image} alt={project.name ? project.name + " project image" : "Project image"} />}
            <b>{project.name || "Untitled"}</b>
            {project.description && <p>{project.description}</p>}
          </div>
        ))}
        {hasContact && (
          <section className="contact-section">
            <h3>Contact</h3>
            {contact.message && <p>{contact.message}</p>}
            <dl>
              {contact.email && <><dt>Email</dt><dd><a href={"mailto:" + encodeURIComponent(contact.email)}>{contact.email}</a></dd></>}
              {contact.phone && <><dt>Phone</dt><dd><a href={"tel:" + contact.phone.replace(/[^+0-9]/g, "")}>{contact.phone}</a></dd></>}
              {contact.location && <><dt>Location</dt><dd>{contact.location}</dd></>}
            </dl>
          </section>
        )}
        <button className="primary" onClick={onExport} disabled={!portfolio.name.trim() || imageJobs > 0}>Download portfolio.html</button>
        {user ? (
          <button className="ghost wide" onClick={onSave} disabled={!portfolio.name.trim() || imageJobs > 0}>{currentId ? "Save changes" : "Save to my portfolios"}</button>
        ) : (
          <p className="hint">Sign in to save portfolios to your account.</p>
        )}
        {note && <p className="hint" role="status">{note}</p>}
      </div>
    </aside>
  );
}
