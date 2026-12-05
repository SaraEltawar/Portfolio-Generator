import { cleanPortfolio } from "../services/portfolio.service.js";
import { renderPortfolioHtml } from "../render/render.js";

export const exportPortfolio = () => async (req, res) => {
  const portfolio = cleanPortfolio(req.body);
  res
    .type("html")
    .set("Content-Disposition", 'attachment; filename="portfolio.html"')
    .send(renderPortfolioHtml(portfolio));
};
