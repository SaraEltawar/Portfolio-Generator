import { HttpError } from "./http-error.js";

// Runs an async route handler and turns thrown errors into JSON responses.
export const asyncHandler = fn => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    const known = error instanceof HttpError;
    res.status(known ? error.status : 500).json({ error: known ? error.message : "Server error" });
  }
};
