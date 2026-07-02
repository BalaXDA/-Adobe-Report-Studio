# Adobe Report Studio

An internal Next.js 14 web app for building Adobe test reports from daily QA data — with multi-app workspaces, dashboards, Excel bulk import, charts, summaries, trend graphs, and PDF export.

The seed dataset covers **10 Adobe apps** with **15 days** of demo reports across **Mac Intel / Mac ARM / Windows**.

> **For AI assistants (any IDE / any LLM):** read [`AGENTS.md`](./AGENTS.md) first — it is the canonical project context file.
>
> **For full product docs with screenshots:** see [`PROJECT.md`](./PROJECT.md).

---

## Run locally — 3 commands, zero external services

No Docker. No Postgres install. The default storage is a SQLite file written under `prisma/dev.db`.

```bash
cp .env.example .env   # DATABASE_URL + AUTH_SECRET
npm install            # installs deps + runs prisma generate
npm run setup          # creates the SQLite DB and seeds demo data
npm run dev            # http://localhost:3000
```

Sign in with seeded credentials (see [`AGENTS.md`](./AGENTS.md#quick-start-local) or [`PROJECT.md`](./PROJECT.md)).

> The first run writes `prisma/dev.db` (gitignored). Re-seed any time with `npm run db:reset`.

---

## Deploy to Vercel — 2 steps

Serverless functions can't write SQLite files, so for production we recommend Vercel/Neon Postgres. **You don't need to edit the schema** — the `scripts/prebuild.mjs` step automatically switches the Prisma provider to `postgresql` whenever `DATABASE_URL` looks like a Postgres URL.

### Step 1 — Push to GitHub and import in Vercel

```bash
git push
```

In the Vercel dashboard: **Add New… → Project → Import this GitHub repo**, then click **Deploy** (a first deploy without a database will still succeed; the app will just 500 on data routes until you add the DB).

### Step 2 — Add a Postgres database

In your Vercel project: **Storage → Create Database → Neon (Postgres)** (free tier, one click). Vercel automatically injects `DATABASE_URL` into all environments. Trigger a redeploy and the prebuild step will:

1. Detect the Postgres `DATABASE_URL` and flip the schema provider to `postgresql`.
2. Run `prisma generate`.
3. Run `prisma db push` to create all tables.
4. Auto-seed 15 days of demo data (only on the first deploy, when the DB is empty).
5. Build Next.js.

---

## What you get

- **App picker** — choose a product workspace (Photoshop, Premiere Pro, etc.).
- **Per-app dashboard** — KPIs, 7d/15d pass-fail trend, bug trend, platform breakdown.
- **Reports** — list, create, edit, preview, duplicate, PDF export per app.
- **Excel bulk import** — template download + upload for bugs, test cases, and device configs.
- **Admin console** — users, apps, dropdown options, audit log.
- **Auth** — cookie sessions with `ADMIN` / `QA` / `VIEWER` roles and per-app access.

See [`AGENTS.md`](./AGENTS.md) for the full route map, data model, and “where to change things” table.

## Available scripts

```bash
npm run dev          # Next.js dev server
npm run setup        # First-time DB create + seed
npm run db:push      # Apply schema changes to the DB
npm run db:seed      # Re-run the seed
npm run db:reset     # Drop everything and reseed
npm run db:studio    # Visual DB browser
npm run build        # Production build (used by Vercel)
npm run start        # Run the production build
npm run lint         # ESLint
```

## Test result vocabulary

| Outcome | Meaning |
| --- | --- |
| `PASS` | Test executed and passed |
| `FAIL` | Test executed and failed |
| `NA` | Not applicable on this platform |
| `UNTESTED` | Skipped today (default) |

Bug `status` is a free-text field; `Closed`, `Resolved`, and `Done` are treated as closed when computing **active bugs**.

## Notes

- SQLite is great for local + small teams; for multi-user prod, Postgres is the right call.
- Set a strong `AUTH_SECRET` in production.
- The seed wipes existing data before inserting. Don't run it against a production DB.
