# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Full-stack todo app: a React 19 + Vite + Tailwind CSS v3 SPA in `frontend/`, and a Node REST API in `backend/` (Fastify 5, ES modules) that persists to a JSON file. No database, no auth. User-facing text, error messages, and docs are in **French**; keep new strings in French.

## Commands

Run each from its own directory (`frontend/` or `backend/`); there is no root `package.json`.

**Backend** (port 5000, override with `PORT`)
- `npm run dev` — `node --watch server.js`
- `npm start` — `node server.js`
- `docker compose up --build` — container with `./data` mounted as a volume

**Frontend** (port 5173)
- `npm run dev` — Vite dev server; proxies `/api` to `http://localhost:5000`, so start the backend first
- `npm run build` — outputs to `frontend/dist`
- `npm run lint` — oxlint (config in `.oxlintrc.json`)
- `npm test` — Vitest, single run (jsdom, globals, `src/test/setup.js`)
- `npm run test:watch`
- Single test: `npx vitest run src/test/addTodo.integration.test.jsx` (add `-t "<test name>"` to target one case)

There are no backend tests.

## Architecture

**Backend (`backend/server.js`, single file):** Fastify routes under `/api/todos` (list with filters and sort, `/stats`, create, partial `PUT`, `PATCH /:id/toggle`, delete, `DELETE /completed/clear`). On every request it reads and rewrites the whole `data/todos.json` synchronously; `ensureDataStore()` seeds sample todos if the file is missing. IDs are `Date.now()` strings. Input is validated with JSON Schemas on each route, and a custom `setErrorHandler` turns Ajv errors into French messages. Every error response has the shape `{ error: "..." }`. If `../frontend/dist` exists, the server also serves the built SPA with an `index.html` fallback, so a production build runs on one origin at port 5000.

**Frontend:** `src/App.jsx` holds all state (todos, stats, filters, modal/confirm/toast state) and refetches todos and stats together via `fetchData` whenever filters change or a mutation succeeds. Components in `src/components/` are presentational and receive callbacks as props. All HTTP calls go through `src/api/todoApi.js`, which uses relative `/api/todos` URLs and throws `Error(err.error)` so the toast can show the backend message.

**Cross-cutting invariants:**
- `CATEGORIES` / `PRIORITIES` / `DUE_FILTERS` / `SORTS` in `backend/server.js` must stay in sync with the lists in `frontend/src/components/FilterBar.jsx` (`CATEGORIES`, `PRIORITIES`, `DUE_FILTERS`, `SORT_OPTIONS`).
- Stats are not included in mutation responses, so the client has to call `/stats` again after each change.
- Don't send `Content-Type: application/json` on bodyless requests (`GET`, `DELETE`, `PATCH .../toggle`): Fastify returns 400 on an empty JSON body.
- IDs are always strings; compare with `===` against strings.

**Tests:** The integration test renders `<App />` and mocks `global.fetch` with a URL/method router that simulates the backend. New tests should follow the same approach, not hit a real server.

## Docs

- `docs/API.md` — authoritative endpoint/validation reference (up to date with Fastify).
- `backend/backend.md` — backend overview in French (stack, persistence, validation, production mode).
