// Every call to the Express API goes through here.
async function request(method, url, body) {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}

export const getMe = () => request("GET", "/api/auth/me");
export const login = (email, password) => request("POST", "/api/auth/login", { email, password });
export const register = (email, password) => request("POST", "/api/auth/register", { email, password });
export const logout = () => request("POST", "/api/auth/logout", {});

export const listPortfolios = () => request("GET", "/api/portfolios");
export const createPortfolio = data => request("POST", "/api/portfolios", data);
export const updatePortfolio = (id, data) => request("PUT", `/api/portfolios/${id}`, data);
export const deletePortfolio = id => request("DELETE", `/api/portfolios/${id}`);

export async function fetchGithubPortfolio(username) {
  const response = await fetch(`/api/github/${encodeURIComponent(username)}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Failed");
  return data;
}

export async function downloadPortfolioHtml(portfolio) {
  let response;
  try {
    response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(portfolio),
    });
  } catch {
    throw new Error("Could not download. Check the server and try again.");
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Export failed");
  }
  return response.blob();
}
