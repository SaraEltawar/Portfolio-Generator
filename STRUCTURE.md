# Project structure

```
Portfolio-Generator/
├── client/                     React app (Vite)
│   ├── public/                 static files copied as-is (favicon)
│   ├── index.html              Vite entry page
│   ├── vite.config.js          dev server + /api proxy to :4000
│   └── src/
│       ├── main.jsx            mounts <App />
│       ├── App.jsx             providers + which page to show
│       ├── assets/             images and other imported assets
│       ├── components/         reusable UI pieces
│       ├── context/            React context (signed-in user)
│       ├── data/               static data (themes)
│       ├── hooks/              reusable state logic
│       ├── pages/              one file per screen
│       ├── services/           API calls
│       ├── styles/             CSS
│       └── utils/              pure helpers (art, images, icons, css vars)
└── server/                     Express API (Node 24)
    ├── index.js                entry point (npm start)
    ├── src/
    │   ├── app.js              creates the Express app
    │   ├── config/             paths and allowed origins
    │   ├── controllers/        request handlers
    │   ├── db/                 SQLite connection and schema
    │   ├── middleware/         origin check, auth, errors, static client
    │   ├── render/             portfolio.html generator + themes and icons
    │   ├── routes/             URL -> controller mapping
    │   ├── services/           auth, portfolios, GitHub
    │   └── utils/              small shared helpers
    └── tests/                  node --test files
```

Request flow: `routes/` picks the URL, `controllers/` handles it, `services/` holds the
logic and data access, `render/` turns a portfolio into the exported HTML page.

Client flow: `pages/` compose `components/`, keep state in `hooks/` and `context/`,
and talk to the API through `services/api.js`.
