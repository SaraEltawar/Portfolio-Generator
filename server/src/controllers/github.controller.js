import { fetchGithubPortfolio } from "../services/github.service.js";

export const getGithubProfile = fetchImpl => async (req, res) => {
  res.json(await fetchGithubPortfolio(req.params.username, fetchImpl));
};
