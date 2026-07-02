# AGENTS.md — Adobe Report Studio

Use this file as the **single source of context** when working on this repo in any IDE or with any LLM (Cursor, Copilot, Windsurf, Claude Code, etc.). It describes what the app is, how it is built, and where to make changes.

For human-readable product docs with screenshots, see [`PROJECT.md`](./PROJECT.md). For quickstart/deploy, see [`README.md`](./README.md).

---

## What this project is

**Adobe Report Studio** is an internal Next.js 14 web app for QA teams to capture daily test data per Adobe product and publish polished reports with KPI dashboards, trend charts, platform breakdowns, Excel bulk import, preview, and PDF export.

**Current architecture (important):**
- **Multi-app workspaces** — users pick an Adobe app (Photoshop, Premiere Pro, etc.) and work within that scope.
- **Authentication enabled** — cookie-based sessions with roles `ADMIN`, `QA`, `VIEWER` and per-user app access.
- **Local dev uses SQLite** (`prisma/dev.db`); production uses PostgreSQL on Vercel (auto-detected at build time).

> Do **not** assume auth is disabled. Older docs (`DOCUMENTATION.md`, parts of `README.md`) may describe a legacy open-access build.

---

## Quick start (local)

```bash
cp .env.example .env          # DATABASE_URL + AUTH_SECRET
npm install                   # postinstall runs prisma generate
npm run setup                 # prisma db push + seed demo data
npm run dev                   # http://localhost:3000
```

**Requirements:** Node.js 18.17+ or 20 LTS.

**Demo login (from seed):**

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@adobereport.local` | `Admin@12345` |
| QA | `qa.user@adobereport.local` | `User@12345` |

**Useful scripts:**

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run setup` | Create DB + seed |
| `npm run db:push` | Apply schema changes |
| `npm run db:seed` | Re-run seed |
| `npm run db:reset` | Wipe DB and reseed |
| `npm run db:studio` | Prisma Studio GUI |
| `npm run build` | Prebuild + production build |
| `npm run lint` | ESLint |

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 App Router (Server Components + Route Handlers) |
| Language | TypeScript 5 |
| UI | React 18, Tailwind CSS 3, Radix UI, shadcn-style components in `src/components/ui` |
| Charts | Recharts |
| Forms | `react-hook-form` + Zod |
| Excel | SheetJS (`xlsx`) in `src/lib/excel.ts` |
| ORM | Prisma 5 → SQLite (local) / PostgreSQL (prod) |
| PDF | `@react-pdf/renderer` |
| Auth | Custom HMAC-signed cookie session in `src/lib/auth.ts` |
| Dates | `date-fns` |

---

## Architecture

```
Browser
  │
  ├── /login ──POST /api/auth/login──► sets ars_session cookie
  │
  ├── (app) layout ── requireUser() + app access checks
  │     ├── Server Components ──► Prisma (reads)
  │     └── Client Components ──► fetch() → /api/* (writes)
  │
  └── /api/reports/[id]/pdf ──► @react-pdf/renderer
                         Prisma ──► SQLite / Postgres
```

**Patterns to follow:**
- **Reads:** `async` Server Components call `prisma` directly. Many pages use `export const dynamic = "force-dynamic"`.
- **Writes:** Client forms POST/PUT to Route Handlers; validate with Zod (`src/lib/validators.ts`), persist with Prisma.
- **Report updates:** children (`bugs`, `devices`, `testResults`) are deleted and recreated in one `prisma.$transaction`.
- **Auth:** enforce in `(app)/layout.tsx` via `requireUser()`; per-app routes use `requireAppAccess(appId)`; admin routes use `requireAdmin()`.

---

## Directory map

```
prisma/
  schema.prisma          # Data models (SQLite locally; auto-switches to postgres on Vercel)
  seed.ts                # Demo users, 10 Adobe apps, 15 days of reports each
scripts/
  prebuild.mjs           # Build-time provider flip, db push, auto-seed, next build
src/
  app/
    page.tsx             # Landing page (LandingHero)
    login/page.tsx       # Sign-in
    (app)/               # Authenticated shell (AppShell sidebar)
      apps/page.tsx      # App picker
      apps/[appId]/      # Per-app dashboard, reports CRUD, preview, edit
      admin/             # Users, apps, options, audit log
      dashboard/         # Legacy non-app-scoped routes (kept for compatibility)
      reports/
      settings/
    api/
      auth/              # login, logout
      apps/[appId]/reports/
      reports/           # CRUD, duplicate, PDF
      admin/             # users, apps, options
  components/
    app-shell.tsx        # Nav + layout
    landing/             # Marketing/landing UI
    charts/              # Recharts trend components
    report/              # Form, preview, bulk Excel import controls
    ui/                  # Button, Card, Dialog, Table, etc.
  lib/
    auth.ts              # Session, requireUser, requireAdmin, requireAppAccess
    apps.ts              # getVisibleApps, app helpers
    excel.ts             # Template download + import parsing
    password.ts          # Password hashing
    prisma.ts            # Singleton Prisma client
    report-helpers.ts    # KPIs, trends, platform summaries
    types.ts             # String-literal unions (Platform, TestOutcome, …)
    validators.ts        # Zod schemas for API + forms
    pdf-document.tsx     # PDF template
docs/screenshots/        # UI screenshots referenced by PROJECT.md
sample-100-testcases.xlsx  # Sample file for test-results import
```

---

## Routes

### Pages

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/login` | Sign in |
| `/apps` | Pick an Adobe product workspace |
| `/apps/[appId]/dashboard` | KPIs + charts for one app |
| `/apps/[appId]/reports` | Report list |
| `/apps/[appId]/reports/new` | Create report (Excel import) |
| `/apps/[appId]/reports/[id]` | Preview |
| `/apps/[appId]/reports/[id]/edit` | Edit report |
| `/admin` | Admin home |
| `/admin/users` | Manage users |
| `/admin/apps` | Manage Adobe apps |
| `/admin/options` | Dropdown options per app |
| `/admin/audit` | Audit log |

Legacy routes under `/dashboard`, `/reports`, `/settings` still exist but **prefer app-scoped routes** for new work.

### API

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/api/auth/login`, `/api/auth/logout` | Session |
| `POST` | `/api/apps/[appId]/reports` | Create report in app |
| `GET`/`PUT`/`DELETE` | `/api/reports/[id]` | Read/update/delete |
| `POST` | `/api/reports/[id]/duplicate` | Clone report |
| `GET` | `/api/reports/[id]/pdf` | PDF export |
| `*` | `/api/admin/users`, `/api/admin/apps`, `/api/admin/options` | Admin CRUD |

---

## Data model (Prisma)

SQLite has no native enums — store enum-like values as strings and validate in `src/lib/types.ts` + `src/lib/validators.ts`.

```
User ─< UserAppAccess >─ AdobeApp
User ─< Report                 AdobeApp ─< Report
                     Report ─< Bug
                            ├─< DeviceConfiguration
                            └─< TestResult
AdobeApp ─< ReportOption
User ─< AuditLog
```

| Model | Purpose |
| --- | --- |
| `User` | Account; `role`, `passwordHash`, `active` |
| `AdobeApp` | Product workspace (Photoshop, etc.) |
| `UserAppAccess` | Which apps a user can access |
| `Report` | Daily report scoped to one app |
| `Bug` | Jira-linked bug row |
| `DeviceConfiguration` | Test machine spec |
| `TestResult` | One testcase × three platforms |
| `ReportOption` | Configurable dropdown values |
| `AuditLog` | Login and admin activity |

---

## Domain vocabulary

| Concept | Values / rules |
| --- | --- |
| `Role` | `ADMIN`, `QA`, `VIEWER` |
| `ReportStatus` | `DRAFT`, `PUBLISHED` |
| `Platform` | `MAC_INTEL`, `MAC_ARM`, `WINDOWS` |
| `TestOutcome` | `PASS`, `FAIL`, `NA`, `UNTESTED` (default) |
| `BugPriority` | `P0`–`P4` |
| Active bug | `status` not in `Closed`, `Resolved`, `Done` (case-insensitive) |

Excel import parsing rules live in `src/lib/excel.ts` (forgiving headers, platform aliases, etc.).

---

## Where to change things

| Task | Start here |
| --- | --- |
| Add DB column / model | `prisma/schema.prisma` → `npm run db:push` |
| Change allowed enum values | `src/lib/types.ts` + `src/lib/validators.ts` |
| Auth / sessions / access | `src/lib/auth.ts`, `(app)/layout.tsx` |
| Report business logic / KPIs | `src/lib/report-helpers.ts` |
| Excel templates / import | `src/lib/excel.ts`, `src/components/report/bulk-import-controls.tsx` |
| Report form UI | `src/components/report/report-form.tsx` |
| Charts | `src/components/charts/trend-charts.tsx` |
| PDF layout | `src/lib/pdf-document.tsx` |
| New app-scoped page | `src/app/(app)/apps/[appId]/...` |
| Admin feature | `src/app/(app)/admin/...` + `src/app/api/admin/...` |
| Seed / demo data | `prisma/seed.ts` |
| Vercel build / DB switch | `scripts/prebuild.mjs` |

---

## Conventions for AI assistants

1. **Match existing patterns** — Server Components for reads, Route Handlers + Zod for writes, Tailwind + Radix for UI.
2. **Keep changes scoped** — one feature per diff; don't refactor unrelated files.
3. **App-scoped first** — new report/dashboard work belongs under `/apps/[appId]/`, not legacy `/reports`.
4. **Validate at boundaries** — use `validators.ts`; don't trust client payloads.
5. **No Prisma enums** — use string fields + TypeScript unions.
6. **Don't commit secrets** — `.env` is gitignored; only change `.env.example` for new vars.
7. **Seed is destructive** — `db:seed` / `db:reset` wipe existing data; never run against production.
8. **Test locally** — `npm run dev` after schema or API changes; `npm run lint` before finishing.

---

## Environment variables

| Variable | Local | Production |
| --- | --- | --- |
| `DATABASE_URL` | `file:./dev.db` | Postgres URL from Vercel/Neon |
| `AUTH_SECRET` | Any secret string | Strong random secret |

Copy from `.env.example` to `.env` for local dev.

---

## Deployment (Vercel)

1. Push to GitHub and import repo in Vercel.
2. Add Neon Postgres via Vercel Storage (sets `DATABASE_URL`).
3. Set `AUTH_SECRET` in Vercel env vars.
4. Deploy — `scripts/prebuild.mjs` switches Prisma to PostgreSQL, pushes schema, auto-seeds empty DB, then builds.

---

## Sample assets

- `sample-100-testcases.xlsx` — 100 test cases for trying bulk test-result import.
- `docs/screenshots/` — UI screenshots for documentation.

---

## Out of scope / legacy

- `src/lib/default-user.ts` — unused leftover from the pre-auth build; do not extend.
- `DOCUMENTATION.md` — describes an older single-app, no-auth architecture; prefer this file + `PROJECT.md`.
- Do not add `pnpm-lock.yaml` unless the project officially migrates from npm (`package-lock.json` is canonical today).

---

## Suggested prompt for any LLM

When starting a task, paste:

> Read `AGENTS.md` in the repo root first. Follow its architecture, routes, and conventions. Make minimal, focused changes. After edits, say how to verify locally (`npm run dev`, which URL, which login).
