// Turns body-parser failures into the JSON errors the client expects.
export function bodyParserErrorHandler(err, req, res, next) {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Portfolio is too large. Remove some images and try again." });
  }
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON" });
  }
  next(err);
}
