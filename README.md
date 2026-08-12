# Application Management Dashboard

An internal dashboard that lets an operations team view, search, filter, and process
customer applications for financial products — built for the Full-Stack Intern Assessment.

## 1. Project Overview

The app has two views:

- **Dashboard** (`/`) — live summary metrics (Total / Pending / Approved / Rejected), a
  searchable, filterable, sortable, paginated table of applications.
- **Application Details** (`/applications/[id]`) — full applicant, education, and
  application info, plus a control to change the application's status. The change is
  saved to the database immediately, so it survives a refresh.

All data is served through a small REST-style API and stored in a real database (not
mock/in-memory data), so nothing is hard-coded.

## 2. Technology Stack

| Layer      | Choice                          |
|------------|----------------------------------|
| Framework  | Next.js 14 (App Router)          |
| Language   | JavaScript (React 18)            |
| Styling    | Tailwind CSS                     |
| Backend    | Next.js Route Handlers (`app/api/...`) — no separate server needed |
| ORM        | Prisma                           |
| Database   | SQLite (local dev) → Postgres (production, see Deployment) |
| Validation | Zod                              |

**Why this stack:** Next.js lets one project hold both the React frontend and the API
routes, which is the fastest way to ship a correct, working full-stack app inside a tight
time limit — there's no separate backend service to stand up, configure CORS for, or
deploy independently. Prisma gives type-safe queries and makes the "SQLite locally,
Postgres in production" swap a two-line change instead of a rewrite. Tailwind keeps the
UI consistent and fast to build without hand-rolling a CSS file per component. The whole
stack runs first-class on Vercel with zero extra configuration.

## 3. Architecture

```
Browser (React client components)
   │  fetch()
   ▼
Next.js Route Handlers  (app/api/applications/...)
   │  Zod validation
   ▼
Prisma Client  (lib/prisma.js)
   │
   ▼
Database (SQLite file locally / Postgres in production)
```

- **UI / data separation:** pages under `app/` never talk to Prisma directly — they only
  call the `/api/applications*` endpoints. All business logic (search, filtering,
  validation, status rules) lives in the API layer, so the frontend could be swapped out
  without touching the backend.
- **Single source of truth for status values:** `lib/validation.js` defines
  `STATUS_VALUES = ["Pending", "Approved", "Rejected"]` once, and both the API and the UI
  import it — no duplicated/typo-able strings.
- **Components** (`components/`) are small and single-purpose: `StatsCards`,
  `FilterBar`, `ApplicationsTable`, `Pagination`, `StatusBadge`.

## 4. Setup Instructions

Requirements: Node.js 18.17+ and npm.

```bash
# 1. Install dependencies (this also runs `prisma generate` automatically)
npm install

# 2. Create your local env file
cp .env.example .env
# .env already defaults to: DATABASE_URL="file:./dev.db"

# 3. Create the SQLite database and tables
npx prisma db push

# 4. Seed it with 20 sample applications
npm run seed

# 5. Run the app
npm run dev
```

Open **http://localhost:3000**.

To inspect the database visually at any time: `npx prisma studio`.

## 5. Environment Variables

| Variable       | Required | Example                          | Notes                                   |
|----------------|----------|-----------------------------------|------------------------------------------|
| `DATABASE_URL` | Yes      | `file:./dev.db`                   | SQLite locally. Postgres URL in production. |

No secrets are committed — `.env` is git-ignored; `.env.example` documents the shape only.

## 6. API Documentation

All responses are JSON. Errors return `{ "error": "message" }` with a non-2xx status.

### `GET /api/applications`
Query params (all optional): `search`, `status` (`All|Pending|Approved|Rejected`),
`sort` (`newest|oldest`), `page` (default `1`), `pageSize` (default `8`).
```json
{
  "data": [ { "id": "...", "applicationCode": "APP-1001", "applicantName": "Rahul Sharma", "...": "..." } ],
  "pagination": { "page": 1, "pageSize": 8, "total": 20, "totalPages": 3 }
}
```

### `GET /api/applications/:id`
`:id` accepts either the internal id or the human-friendly code (`APP-1001`).
Returns `{ "data": { ... } }` or `404` if not found.

### `PATCH /api/applications/:id/status`
Body: `{ "status": "Approved" }` — must be one of `Pending | Approved | Rejected`.
Returns the updated record, or `400` for an invalid status / `404` if not found.

### `GET /api/applications/stats`
```json
{ "data": { "total": 20, "pending": 8, "approved": 7, "rejected": 5 } }
```
Computed live with `prisma.count()` on every request — never cached/hard-coded.

## 7. Design Decisions

- **Server-side search/filter/sort/pagination** — all done in the database query
  (`WHERE`, `ORDER BY`, `skip`/`take`) rather than fetching everything and filtering in
  the browser. This scales correctly and matches what a real operations dashboard needs.
- **Lookup by human-readable code** — `applicationCode` (`APP-1001`) is unique and used
  in URLs (`/applications/APP-1001`) instead of the internal database id, which is
  friendlier to read/share and closer to how the business scenario refers to
  applications.
- **Debounced search input** — the search box waits 350ms after the user stops typing
  before calling the API, so it doesn't fire a request per keystroke.
- **Validation lives in one place** (`lib/validation.js`, Zod schemas) and is reused by
  every route that needs it, so validation rules can't drift between endpoints.

## 8. Known Limitations

Scoped out to stay inside the time constraint — the app was prioritized for reliable
core functionality over feature count:

- No authentication/login — this is an internal tool prototype, not production-hardened.
- No "create new application" form (bonus feature) — applications are seeded directly.
- No charts/analytics beyond the four summary counts.
- No audit history of status changes (only the current status + `updatedAt` timestamp
  are stored).
- SQLite is used for local development for zero-setup convenience; production
  deployments should point `DATABASE_URL` at a hosted Postgres instance (see below) —
  serverless platforms like Vercel don't offer a persistent filesystem for SQLite.

## 9. Deploying to Vercel

SQLite works locally, but Vercel's serverless functions don't have a persistent
filesystem, so production needs a real hosted database. This is a small, one-time change:

1. **Create a free Postgres database** — the fastest option is
   [Neon](https://neon.tech) (or Vercel Postgres / Supabase). Copy the connection string.
2. **Update `prisma/schema.prisma`:**
   ```prisma
   datasource db {
     provider = "postgresql"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
3. **Push the schema to your new database:**
   ```bash
   DATABASE_URL="your-postgres-connection-string" npx prisma db push
   DATABASE_URL="your-postgres-connection-string" npm run seed
   ```
4. **Push your code to GitHub**, then in Vercel: **New Project → Import your repo**.
5. In the Vercel project's **Settings → Environment Variables**, add `DATABASE_URL` with
   the same Postgres connection string.
6. Deploy. Vercel runs `npm install` (which runs `prisma generate`) and `npm run build`
   automatically — no extra config needed.

See the step-by-step walkthrough the assistant gave you alongside this project for the
exact click-by-click instructions.
