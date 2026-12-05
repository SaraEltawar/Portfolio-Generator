import { HttpError } from "../utils/http-error.js";
import { themeName } from "../render/themes.js";
import { imageSource } from "../render/images.js";

const str = (v, max, field, required = false) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new HttpError(400, `${field} is required`);
  if (s.length > max) throw new HttpError(400, `${field} is too long`);
  return s;
};
const list = (v, max, field) => {
  if (v == null) return [];
  if (!Array.isArray(v) || v.length > max) throw new HttpError(400, `${field} has too many items`);
  return v;
};
const url = (v, field) => { const s = str(v, 500, field); return !s || /^https?:\/\//i.test(s) ? s : ""; };

export function cleanPortfolio(p) {
  if (!p || typeof p !== "object") throw new HttpError(400, "Invalid portfolio");
  const c = p.contact;
  if (c != null && (typeof c !== "object" || Array.isArray(c))) throw new HttpError(400, "Contact details are invalid");
  const contact = { email: str(c?.email, 254, "Contact email"), phone: str(c?.phone, 40, "Contact phone"), location: str(c?.location, 150, "Contact location"), message: str(c?.message, 500, "Contact note") };
  if (contact.email && !/^[^\s@?&#:]+@[^\s@?&#:]+\.[^\s@?&#:]+$/.test(contact.email)) throw new HttpError(400, "Enter a valid contact email");
  if (contact.phone && (!/^\+?[0-9 ()-]+$/.test(contact.phone) || contact.phone.replace(/\D/g, "").length < 3)) throw new HttpError(400, "Enter a phone number using digits, spaces, parentheses or hyphens");
  return {
    contact,
    theme: themeName(p.theme),
    name: str(p.name, 100, "Name", true), title: str(p.title, 100, "Title"), bio: str(p.bio, 2000, "Bio"),
    avatar: imageSource(p.avatar, "Profile photo", true),
    links: list(p.links, 10, "Links").map(l => ({ label: str(l?.label, 50, "Link label"), url: url(l?.url, "Link URL") })),
    skills: list(p.skills, 30, "Skills").map(s => str(s, 50, "Skill")).filter(Boolean),
    projects: list(p.projects, 20, "Projects").map(x => ({
      name: str(x?.name, 100, "Project name"), description: str(x?.description, 500, "Project description"), url: url(x?.url, "Project URL"),
      image: imageSource(x?.image, "Project image"),
      tags: list(x?.tags, 10, "Tags").map(t => str(t, 30, "Tag")).filter(Boolean),
    })),
  };
}

export function portfolioStore(db) {
  const row = r => r && { id: r.id, title: r.title, updatedAt: r.updated_at, data: JSON.parse(r.data) };
  return {
    list: uid => db.prepare("SELECT * FROM portfolios WHERE user_id=? ORDER BY updated_at DESC, id DESC").all(uid).map(row),
    get: (uid, id) => row(db.prepare("SELECT * FROM portfolios WHERE id=? AND user_id=?").get(id, uid)),
    create(uid, data) {
      const r = db.prepare("INSERT INTO portfolios(user_id,title,data,updated_at) VALUES(?,?,?,?)").run(uid, data.name, JSON.stringify(data), Date.now());
      return this.get(uid, Number(r.lastInsertRowid));
    },
    update(uid, id, data) {
      const r = db.prepare("UPDATE portfolios SET title=?, data=?, updated_at=? WHERE id=? AND user_id=?").run(data.name, JSON.stringify(data), Date.now(), id, uid);
      return r.changes ? this.get(uid, id) : null;
    },
    remove: (uid, id) => db.prepare("DELETE FROM portfolios WHERE id=? AND user_id=?").run(id, uid).changes > 0,
  };
}
