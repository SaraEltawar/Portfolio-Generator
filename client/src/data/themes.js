// Theme definitions for the client UI. The server keeps its own copy of the same
// themes in server/src/render/themes.js (used when rendering portfolio.html).
export const THEMES = {
  paper: { label: "Paper", layout: "standard", vars: { paper: "#f4f0e8", ink: "#1e1a16", muted: "#6b645a", line: "#d9d2c5", accent: "#b4491f", head: 'Georgia,"Iowan Old Style","Palatino Linotype",serif', body: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
  midnight: { label: "Midnight", layout: "standard", vars: { paper: "#14171c", ink: "#e8e6e1", muted: "#98a1ac", line: "#2c333c", accent: "#e0a458", head: 'Georgia,"Iowan Old Style","Palatino Linotype",serif', body: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
  studio: { label: "Studio", layout: "standard", vars: { paper: "#ffffff", ink: "#111111", muted: "#5f6368", line: "#e4e4e4", accent: "#1d4ed8", head: '"Segoe UI",system-ui,-apple-system,sans-serif', body: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
  terminal: { label: "Terminal", layout: "terminal", vars: { paper: "#0f140f", ink: "#c4ecc4", muted: "#73936f", line: "#263626", accent: "#4fd37a", head: 'ui-monospace,"Cascadia Code","JetBrains Mono",Consolas,monospace', body: 'ui-monospace,"Cascadia Code","JetBrains Mono",Consolas,monospace' } },
  magazine: { label: "Magazine", layout: "magazine", vars: { paper: "#faf6ef", ink: "#191512", muted: "#776a5c", line: "#e0d6c6", accent: "#c1121f", head: 'Georgia,"Times New Roman",serif', body: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
  blueprint: { label: "Blueprint", layout: "blueprint", vars: { paper: "#0e2a47", ink: "#eaf4ff", muted: "#9db8d2", line: "#3a5b80", accent: "#7fd4ff", head: '"Segoe UI",system-ui,-apple-system,sans-serif', body: '"Segoe UI",system-ui,-apple-system,sans-serif' } },
};
export const themeName = t => (Object.hasOwn(THEMES, t) ? t : "paper");
export const themeLayout = t => THEMES[themeName(t)].layout;
export const themeCss = t => {
  const v = THEMES[themeName(t)].vars;
  return `--paper:${v.paper};--ink:${v.ink};--muted:${v.muted};--line:${v.line};--accent:${v.accent};--head:${v.head};--body:${v.body}`;
};
