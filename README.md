# Portfolio Generator (React + Node)

Generates a portfolio page from a public GitHub username or from manually entered info. Edit it live, pick a theme, download a standalone portfolio.html, or create an account and keep your saved portfolios.

## Features

- Import from a public GitHub username, or enter everything manually. Every field stays editable before export.
- Six themes: Midnight (dark), Studio (light), Paper (warm), Terminal (code-inspired), Magazine (editorial), and Blueprint (engineering-inspired), with generated artwork and light animations.
- Separate sign-in and account-creation page, colored action buttons, and responsive layouts.
- Download a self-contained portfolio.html.
- Local accounts: register, sign in, and save, edit or delete your portfolios. Passwords are stored as scrypt hashes, sessions as HTTP-only SameSite cookies (7 days), and data in a local SQLite file at server/data/app.db.

## Run

Developed and tested on Node.js 24. You need two terminals, both opened in the project folder.

In the first terminal:

    cd server
    npm install
    npm start

The API runs on http://localhost:4000. A Node ExperimentalWarning about SQLite may appear on startup; it is expected.

In the second terminal:

    cd client
    npm install
    npm run dev

The UI runs on http://localhost:5173 and proxies /api to the server. Open http://localhost:5173.

Optional: set GITHUB_TOKEN on the server to raise the GitHub public-API rate limit.

## Built UI and isolated demo

To serve the built UI and API together, run `npm run build` in `client`, then `npm start` in `server`. Open http://localhost:4000. The client development server is not needed for this mode.

For an isolated demo, set `DB_PATH` to a separate database file before starting the server. Relative paths are resolved from the terminal's current folder. For example, in Windows cmd opened in `server`:

    set DB_PATH=data\demo.db
    npm start

This uses `server/data/demo.db` instead of the normal `server/data/app.db`. Do not point a public demo at your personal database.

`NODE_ENV=production` requires an explicit `DB_PATH` and marks session cookies Secure. Use HTTPS when testing sign-in in that mode. For local HTTP testing, leave `NODE_ENV` unset in a fresh terminal.

## Test

    cd server
    npm test

10 tests covering GitHub mapping, export themes and HTML escaping, account and session behavior, invalid and duplicate credentials, login throttling, saved-portfolio ownership and validation, origin and content-type guards, and file-database persistence.

## Scope and choices

- Local demo / coursework project. Not production-hardened: no email verification, no password reset, no GitHub OAuth, public GitHub data only.
- Forks and archived repos are skipped; the top 6 repos by stars are imported; skills come from repo languages.
- The exported page escapes all text and only allows http(s) links.
- Skills imported from GitHub are the languages of the user's repos, not a measure of proficiency; edit them freely.
