# Trello Clone

A Kanban board built with React 19, TypeScript and Express. Boards save
themselves automatically to Postgres.

![A board with lists of cards showing labels, due dates and checklist progress](docs/screenshot.png)

## Features

- **Multiple boards.** The home page lists them; create, rename (click the
  board's name) and delete boards. Each board has its own address.
- **Lists and cards.** Add, rename and delete both, and drag them to
  reorder or to move cards between lists.
- **Card details.** Click a card for its description, due date, coloured
  labels and checklist. Cards show their labels, a due-date badge (red when
  overdue, yellow when due today or tomorrow) and checklist progress.
- **Search and filters.** Search card titles, descriptions and checklists,
  and filter by label or due date. Filters are kept in the address, so a
  filtered view can be bookmarked.
- **Keyboard support.** See below.

### Keyboard shortcuts

| Focused on | Keys | Does |
| --- | --- | --- |
| A card | Enter | Opens it |
| A card | Alt + ↑ / ↓ | Moves it within its list |
| A card | Alt + ← / → | Moves it to the top of the next list |
| A list's title | Enter | Renames the list |
| A list's title | Alt + ← / → | Moves the list |

Use Tab to reach cards and lists. Moves are announced to screen readers.

## How it fits together

```
index.html, src/   React app (Vite, React Router)
server/src/        Express API in TypeScript
```

- The app loads a board when you open it and saves it shortly after each
  change, and straight away if you leave the board or close the tab.
- The server stores each board as a row in Postgres, with its lists and
  cards in a JSONB column. In production that database is
  [Neon](https://neon.com); without a `DATABASE_URL` in development, boards
  go to `server/data/board.json` instead.
- In production one Express server hosts both the API and the built app,
  so a single Heroku dyno runs everything.

| Endpoint | Does |
| --- | --- |
| `GET /api/boards` | Lists boards |
| `POST /api/boards` | Creates a board: `{ "name": "..." }` |
| `GET /api/boards/:id` | Loads a board with its lists |
| `PUT /api/boards/:id` | Saves a board's lists: `{ "lists": [...] }` |
| `PATCH /api/boards/:id` | Renames a board: `{ "name": "..." }` |
| `DELETE /api/boards/:id` | Deletes a board |

The server checks every saved board's shape and drops unknown fields.

## Local development

You need Node 22.

```bash
npm install
```

```bash
npm run dev
```

This starts Vite on http://localhost:3000 and the API on port 3001. Vite
forwards `/api` requests to the API. Boards are saved in
`server/data/board.json`, which git ignores.

To use Postgres locally (your Neon database, say), copy `.env.example` to
`.env` and set `DATABASE_URL`. `npm run dev` loads it.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app and the API with live reload |
| `npm test` | Runs the tests with Vitest in watch mode |
| `npm run test:run` | Runs the tests once |
| `npm run build` | Type-checks and builds the app into `build/` and the server into `server/dist/` |
| `npm start` | Runs the built server, as Heroku does |

## Tests

The tests cover the reducer, filters, dates and keyboard moves, the whole
app rendered against a fake API (with Testing Library), and the server's
API and validation.

The Postgres storage tests run only when `TEST_DATABASE_URL` points at a
database. They drop and recreate the `boards` table, so never point it at
a database you care about:

```bash
TEST_DATABASE_URL=postgresql://postgres@localhost:5432/postgres npm run test:run
```

GitHub Actions runs the build and every test, including Postgres, on each
pull request and each push to `main` (`.github/workflows/ci.yml`).

## Deploying to Heroku with Neon

### 1. Create the database on Neon

1. Sign up at [neon.com](https://neon.com) and create a project. The free
   plan is plenty for this app.
2. Copy the connection string from the project dashboard. It looks like
   `postgresql://user:password@ep-....neon.tech/neondb?sslmode=require`.

The server creates its table on first start, so there's nothing else to
set up. A database from the earlier single-board version is upgraded
automatically: its board becomes "My board". Neon pauses the database
after 5 minutes without requests and wakes it on the next one, so the
first load after a quiet spell is slightly slower.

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
git push heroku your-branch:main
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
