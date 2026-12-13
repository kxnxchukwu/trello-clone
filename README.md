# Trello Clone

A Kanban board built with React 19, TypeScript, react-dnd and
styled-components. Create lists and cards, and drag both to reorder them.
The board saves itself automatically to Postgres.

## How it fits together

```
index.html, src/   React app (Vite)
server/src/        Express API in TypeScript
```

- The React app loads the board from `GET /api/board` when it starts, and
  saves it with `PUT /api/board` shortly after each change.
- The server stores the whole board as one JSONB row in Postgres. In
  production that database is [Neon](https://neon.com); without a
  `DATABASE_URL` in development, the board goes to `server/data/board.json`
  instead.
- In production one Express server hosts both the API and the built app,
  so a single Heroku dyno runs everything.

## Local development

You need Node 22.

```bash
npm install
```

```bash
npm run dev
```

This starts Vite on http://localhost:3000 and the API on port 3001. Vite
forwards `/api` requests to the API. The board is saved in
`server/data/board.json`, which git ignores.

To use Postgres locally (your Neon database, say), copy `.env.example` to
`.env` and set `DATABASE_URL`. `npm run dev` loads it.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and the API with live reload |
| `npm test` | Runs the tests with Vitest in watch mode |
| `npm run build` | Type-checks and builds the app into `build/` and the server into `server/dist/` |
| `npm start` | Runs the built server, as Heroku does |

## Deploying to Heroku with Neon

### 1. Create the database on Neon

1. Sign up at [neon.com](https://neon.com) and create a project. The free
   plan is plenty for this app.
2. Copy the connection string from the project dashboard. It looks like
   `postgresql://user:password@ep-....neon.tech/neondb?sslmode=require`.

The server creates its table on first start, so there's nothing else to
set up. Neon pauses the database after 5 minutes without requests and wakes
it on the next one, so the first load after a quiet spell is slightly slower.

### 2. Create the Heroku app

With the [Heroku CLI](https://devcenter.heroku.com/articles/heroku-cli)
installed and logged in:

```bash
heroku create your-app-name
```

```bash
heroku config:set DATABASE_URL='postgresql://user:password@ep-....neon.tech/neondb?sslmode=require'
```

Keep the quotes: the connection string contains characters the shell
would otherwise interpret.

### 3. Deploy

```bash
git push heroku main
```

To deploy a different branch, push it to Heroku's `main`:

```bash
git push heroku feat/neon-heroku-persistence:main
```

Heroku installs dependencies, runs `npm run build`, then starts the
`web` process from the `Procfile`. Open the app with:

```bash
heroku open
```

If something goes wrong, the server logs say why:

```bash
heroku logs --tail
```

In production the server refuses to start without `DATABASE_URL`, because
Heroku wipes the dyno's disk on every restart and a file would lose data.
