# SlotSwapper

**Live demo:** [https://slot-swapper-pi.vercel.app/](https://slot-swapper-pi.vercel.app/)

A peer-to-peer time-slot swapping app — create events, mark them as swappable, browse other users' swappable slots, and request swaps.

---

## Table of contents

1. [Project Overview](#project-overview)
2. [Design choices](#design-choices)
3. [Repository structure](#repository-structure)
4. [Quickstart — run locally](#quickstart--run-locally)

   * [Backend](#backend)
   * [Frontend](#frontend)
5. [Environment variables](#environment-variables)
6. [API endpoints (summary + examples)](#api-endpoints-summary--examples)
7. [Postman / testing tips](#postman--testing-tips)
8. [Assumptions & challenges](#assumptions--challenges)
9. [Production / Deployment notes](#production--deployment-notes)
10. [Future improvements](#future-improvements)
11. [License & contact](#license--contact)

---

## Project overview

**SlotSwapper** is a simple full-stack application to manage personal calendar slots and enable swapping of time slots between users. Core flows:

* Users sign up / log in (JWT auth).
* Users create events (with start/end times).
* Users mark events `SWAPPABLE`.
* Users can browse the marketplace of swappable slots from other users.
* Users can send swap requests; a recipient can accept or reject.

Backend: Node.js + Express + SQLite (lightweight, zero-config DB for the hobby project).
Frontend: React (Vite) with a modern UI and Lottie animations for the landing/login screens.

---

## Design choices

* **SQLite** chosen for simplicity and portability — DB file (`db.sqlite`) is created automatically on server start.
* **JWT** for stateless auth; token lives in `localStorage` on the frontend.
* **API-first** design: frontend talks to `/api/*` routes; backend exposes all the core functionality via REST endpoints.
* **Vite + React** for fast dev build and easy deployment to Vercel.
* UI theme: purple → blue gradient (consistent across auth + marketplace + dashboard) to maintain cohesive visuals.

---

## Repository structure (suggested)

```
/backend
  package.json
  server.js (or index.js)
  db.sqlite (created automatically)
  .env
/frontend
  package.json
  src/
    api.js
    state/auth.js
    pages/
      Login/
      Signup/
      Dashboard/
      Marketplace/
      Requests/
    assets/
      login-animation.json
      signup-animation.json
  vite.config.js
  .env
README.md
.gitignore
```

---

## Quickstart — run locally

> **Prerequisites:** Node.js (v18+ recommended), npm, Git

### Backend

1. `cd backend`
2. `npm install`
3. Create `.env` (see variables below)
4. Start in dev: `npm run dev` (if script exists) or `node server.js` (or `node index.js`)

   * Example: `PORT=4000 JWT_SECRET="your_long_secret" node server.js`
5. Backend will create `db.sqlite` automatically and be reachable at `http://localhost:4000` (or whatever `PORT` you set).

### Frontend

1. `cd frontend`
2. `npm install`
3. Create `.env` in frontend root with `VITE_API_URL` (see below)
4. Start dev server: `npm run dev`
5. Open `http://localhost:5173` (Vite default) or URL printed by `vite`.

> If you use the shipped `api.js` the fronted will call `${import.meta.env.VITE_API_URL}/api/...` if you configured it that way — keep the prefix consistent (see env section).

---

## Environment variables

### Backend `.env` (backend folder)

```
PORT=4000
JWT_SECRET=super_long_secret_here
DATABASE_FILE=./db.sqlite        # optional; defaults to db.sqlite
```

* `JWT_SECRET` **required** for production. If not present the app uses a default (not safe for production).
* `PORT` optional (default in server code is 4000).

### Frontend `.env` (frontend folder) — Vite requires `VITE_` prefix

```
VITE_API_URL=https://slotswapperbcakend.onrender.com/api
```

* Use your deployed backend URL (example above). For local dev use: `VITE_API_URL=http://localhost:4000/api`.

**Important:** after editing `.env` for the frontend you must restart the Vite dev server.

---

## API endpoints (summary + examples)

All endpoints are under `/api` (backend). Replace `BASE` with `http://localhost:4000` or your deployed URL.

> Auth: responses include `{ user, token }` on success. Attach `Authorization: Bearer <token>` header to auth-required endpoints.

### Authentication

| Method |           Endpoint | Body                        | Auth |
| ------ | -----------------: | --------------------------- | ---- |
| POST   | `/api/auth/signup` | `{ name, email, password }` | No   |
| POST   |  `/api/auth/login` | `{ email, password }`       | No   |
| GET    |        `/api/ping` | —                           | No   |

**Signup (curl example)**:

```bash
curl -X POST https://.../api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com","password":"secret"}'
```

**Login (curl example)**:

```bash
curl -X POST https://.../api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret"}'
```

### Events (authenticated)

| Method |          Endpoint | Body                                               | Notes                                |
| ------ | ----------------: | -------------------------------------------------- | ------------------------------------ |
| GET    |     `/api/events` | —                                                  | returns events owned by current user |
| POST   |     `/api/events` | `{ title, startTime (ms), endTime (ms), status? }` | create event (status default `BUSY`) |
| PUT    | `/api/events/:id` | `{ title?, startTime?, endTime?, status? }`        | update                               |
| DELETE | `/api/events/:id` | —                                                  | delete                               |

**Create event (example)**:

```bash
curl -X POST https://.../api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"title":"Meeting","startTime":1660000000000,"endTime":1660003600000}'
```

### Marketplace & Swap

| Method |                        Endpoint | Body                                                                         |
| ------ | ------------------------------: | ---------------------------------------------------------------------------- |
| GET    |          `/api/swappable-slots` | — (returns swappable slots **not** owned by you)                             |
| POST   |             `/api/swap-request` | `{ mySlotId, theirSlotId }` (creates request; sets events to `SWAP_PENDING`) |
| GET    |            `/api/swap-requests` | — (returns `{ incoming, outgoing }`)                                         |
| POST   | `/api/swap-response/:requestId` | `{ accept: true/false }` (accept swaps or reject)                            |

**Request Swap (example)**:

```bash
curl -X POST https://.../api/swap-request \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"mySlotId":23,"theirSlotId":42}'
```

---

## Postman / testing tips

* Use `https://slotswapperbcakend.onrender.com` (deployed backend) or `http://localhost:4000` (local).
* Add a `Bearer` auth header when making protected requests after login.
* You can export a Postman collection (not included here) — or create these requests manually.
* If you get `ERR_CONNECTION_REFUSED`, check that the backend is running and the PORT is correct.
* If you get CORS errors, ensure backend has `app.use(cors())` (present in this code).

---

## Assumptions & challenges

**Assumptions**

* Users are trusted to create/mark events for themselves only.
* Time is stored as epoch milliseconds (UTC) — convert on frontend for display with `new Date(ms).toLocaleString()`.
* SQLite is fine for this demo/internship project (not intended for heavy production loads).

**Challenges faced**

* Handling date/time conversions between browser `datetime-local` and stored epoch milliseconds.
* Maintaining consistent theme and responsive behavior across authentication and dashboard pages.
* Deployment nuances: setting correct `VITE_API_URL` and ensuring CORS and environment variables are correctly configured on hosting platforms (Vercel for frontend, Render for backend).

---

## Production & Deployment notes

**Frontend (deployed to Vercel)**

* Provide `VITE_API_URL` as an Environment Variable on Vercel (Project Settings → Environment Variables).
* Build command: `npm run build`; Output directory: `dist`.

**Backend (deployed to Render)**

* Provide `JWT_SECRET` as an env var in Render.
* Ensure `PORT` variable is bound to the Render port (Render sets `PORT` automatically).
* `db.sqlite` persists in the instance — for production use move to Postgres or another managed DB.

**Common gotchas**

* Vite requires `VITE_` prefixed env vars to be visible in the client.
* If the frontend is still sending requests to `localhost:3000` or `localhost:5000`, ensure your `api.js` points to `import.meta.env.VITE_API_URL` and that you set that variable on the deployment service.
* Restart local servers after modifying `.env`.

---

## How I suggest you push to Git (brief)

1. Add `.gitignore` (include `node_modules`, `.env`, `db.sqlite`):

```
/node_modules
/.env
/db.sqlite
/dist
```

2. Commit frontend and backend separately (or as one monorepo) and push to GitHub.
3. In Vercel import the frontend repo & set env vars. For backend use Render and connect repo & set envs.

---

## Future improvements (ideas)

* Replace SQLite with PostgreSQL for production.
* Add email notifications on swap request accepted/rejected.
* Add a calendar sync (Google Calendar) and timezone-aware UI.
* Add pagination and filtering in Marketplace.
* Improve accessibility and add end-to-end tests.

---

## License & contact

This project is provided for demonstration (no explicit license). Add a license file if you want to open-source it (MIT recommended).

If you want help updating the README with exact commands tailored to your `package.json` scripts (for both frontend & backend), or want me to generate a Postman collection JSON for quick importing, tell me and I’ll add it.

---
