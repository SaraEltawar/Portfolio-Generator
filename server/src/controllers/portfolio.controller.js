import { cleanPortfolio } from "../services/portfolio.service.js";
import { HttpError } from "../utils/http-error.js";

const idParam = req => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, "Not found");
  return id;
};

export const list = store => (req, res) => {
  res.json({ portfolios: store.list(req.user.id) });
};

export const create = store => async (req, res) => {
  res.status(201).json(store.create(req.user.id, cleanPortfolio(req.body)));
};

export const get = store => async (req, res) => {
  const portfolio = store.get(req.user.id, idParam(req));
  if (!portfolio) throw new HttpError(404, "Not found");
  res.json(portfolio);
};

export const update = store => async (req, res) => {
  const portfolio = store.update(req.user.id, idParam(req), cleanPortfolio(req.body));
  if (!portfolio) throw new HttpError(404, "Not found");
  res.json(portfolio);
};

export const remove = store => async (req, res) => {
  if (!store.remove(req.user.id, idParam(req))) throw new HttpError(404, "Not found");
  res.json({ ok: true });
};
