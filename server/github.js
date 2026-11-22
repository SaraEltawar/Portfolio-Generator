const GH = "https://api.github.com";
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }

export async function fetchGithubPortfolio(username, fetchImpl = fetch, token = process.env.GITHUB_TOKEN) {
  if (!/^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(username || "")) throw new HttpError(400, "Invalid GitHub username");
  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-generator", ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const get = async path => {
    const r = await fetchImpl(GH + path, { headers });
    if (r.status === 404) throw new HttpError(404, "GitHub user not found");
    if (r.status === 403 || r.status === 429) throw new HttpError(429, "GitHub rate limit reached, try again later");
    if (!r.ok) throw new HttpError(502, "GitHub request failed");
    return r.json();
  };
  const [user, repos] = await Promise.all([get(`/users/${username}`), get(`/users/${username}/repos?per_page=100&sort=updated`)]);
  const own = repos.filter(r => !r.fork && !r.archived);
  const top = [...own].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 6);
  const langs = {};
  own.forEach(r => r.language && (langs[r.language] = (langs[r.language] || 0) + 1));
  return {
    name: user.name || user.login, title: "Developer", bio: user.bio || "", avatar: user.avatar_url,
    links: [{ label: "GitHub", url: user.html_url }, ...(user.blog ? [{ label: "Website", url: /^https?:/.test(user.blog) ? user.blog : "https://" + user.blog }] : [])],
    skills: Object.entries(langs).sort((a, b) => b[1] - a[1]).map(([l]) => l),
    projects: top.map(r => ({ name: r.name, description: r.description || "", url: r.html_url, tags: [r.language, ...(r.topics || [])].filter(Boolean) })),
  };
}
