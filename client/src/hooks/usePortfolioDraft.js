import { useState } from "react";

// A blank portfolio, and the shape every saved portfolio is merged into.
export const emptyPortfolio = {
  theme: "paper",
  name: "",
  title: "",
  bio: "",
  avatar: "",
  contact: { email: "", phone: "", location: "", message: "" },
  links: [],
  skills: [],
  projects: [],
};

export const visibleLinksOf = links =>
  links.filter(link => {
    try {
      return ["http:", "https:"].includes(new URL(link.url).protocol);
    } catch {
      return false;
    }
  });

// Returns the message to show, or "" when the draft is valid.
export function draftProblem(portfolio) {
  const visible = visibleLinksOf(portfolio.links);
  if (portfolio.links.some(link => link.url && !visible.includes(link))) {
    return "Social links must be full http:// or https:// URLs.";
  }
  return "";
}

// All edits to the portfolio being built happen through this hook.
export function usePortfolioDraft() {
  const [portfolio, setPortfolio] = useState(emptyPortfolio);

  const set = (key, value) => setPortfolio(p => ({ ...p, [key]: value }));
  const setContact = (key, value) =>
    setPortfolio(p => ({ ...p, contact: { ...(p.contact || {}), [key]: value } }));
  const setLink = (index, key, value) =>
    setPortfolio(p => ({ ...p, links: p.links.map((link, i) => (i === index ? { ...link, [key]: value } : link)) }));
  const setProject = (index, key, value) =>
    setPortfolio(p => ({ ...p, projects: p.projects.map((item, i) => (i === index ? { ...item, [key]: value } : item)) }));

  const visibleLinks = visibleLinksOf(portfolio.links);
  const contact = portfolio.contact || {};
  const hasContact = Object.values(contact).some(value => typeof value === "string" && value.trim());

  return { portfolio, setPortfolio, set, setContact, setLink, setProject, visibleLinks, contact, hasContact };
}
