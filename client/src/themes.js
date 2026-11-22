export const THEMES = {
  paper: { label: "Paper", vars: { paper: "#f4f0e8", ink: "#1e1a16", muted: "#6b645a", line: "#d9d2c5", accent: "#b4491f", head: 'Georgia,"Iowan Old Style","Palatino Linotype",serif' } },
  midnight: { label: "Midnight", vars: { paper: "#14171c", ink: "#e8e6e1", muted: "#98a1ac", line: "#2c333c", accent: "#e0a458", head: 'Georgia,"Iowan Old Style","Palatino Linotype",serif' } },
  studio: { label: "Studio", vars: { paper: "#ffffff", ink: "#111111", muted: "#5f6368", line: "#e4e4e4", accent: "#1d4ed8", head: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
};
export const themeName = t => (Object.hasOwn(THEMES, t) ? t : "paper");
export const themeCss = t => {
  const v = THEMES[themeName(t)].vars;
  return `--paper:${v.paper};--ink:${v.ink};--muted:${v.muted};--line:${v.line};--accent:${v.accent};--head:${v.head}`;
};
