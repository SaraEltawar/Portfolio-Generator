import { createApp } from "./src/app.js";

// Demo safety: production mode must name its database explicitly so a demo
// server can never silently open the real local app.db with saved accounts.
if (process.env.NODE_ENV === "production" && !process.env.DB_PATH) {
  console.error("Refusing to start: NODE_ENV=production needs an explicit DB_PATH (demo example: DB_PATH=data\\demo.db). Never run the demo against the real app database.");
  process.exit(1);
}

const port = process.env.PORT || 4000;
createApp().listen(port, () => console.log(`API on http://localhost:${port}`));
