# Adobe Report Studio — Project Guide

> **AI assistants:** use [`AGENTS.md`](./AGENTS.md) as the canonical context file for any IDE or LLM.

Adobe Report Studio is an internal **Next.js 14 (App Router)** web application for QA teams to capture daily test data per Adobe product and turn it into a polished, shareable report — with KPI dashboards, trend charts, platform breakdowns, a print-ready preview, server-side PDF export, and **bulk Excel import** for bugs, test cases, and device configs.

This build is **multi-app and authenticated**: users sign in, pick an Adobe product workspace (Photoshop, Premiere Pro, Acrobat, …), and work only within the apps they're granted access to. Admins additionally get a console to manage users, apps, dropdown options, and an audit log.

> Looking for the original quickstart? See [`README.md`](./README.md). For the earlier single-product architecture notes, see [`DOCUMENTATION.md`](./DOCUMENTATION.md). **This document reflects the current multi-app + auth + Excel-import state of the app.**

---

## Screens

### App picker — choose a product workspace
After signing in, users land on a workspace picker showing each Adobe app, its report count, and how many users have access.

![App picker](docs/screenshots/01-apps-picker.png)

### Dashboard — KPIs and trends per app
Latest-report KPIs (pass / fail / new bugs / active bugs), a 7d/15d pass-fail trend, a bug trend, a platform breakdown, and recent reports — all scoped to the selected app.

![Dashboard](docs/screenshots/02-dashboard.png)

### Reports list
Every report for the app with build, status, pass/fail, new/active bug counts, and quick actions (preview, edit, duplicate, export PDF).

![Reports list](docs/screenshots/03-reports-list.png)

### Create / edit report — with Excel bulk import
A single rich form with sections for report info, summary, bugs, device configs, and detailed per-platform test results. Each data section has **Template** (download a pre-formatted `.xlsx`) and **Import Excel** (upload filled rows) buttons.

![New report form](docs/screenshots/04-new-report-form.png)

The same Template / Import Excel controls appear on **Device configurations** and **Detailed test results**:

![Import controls on device + test sections](docs/screenshots/05-import-controls.png)

### Report preview — print-ready / PDF
A clean read-only view used both for sharing and as the basis for PDF export.

![Report preview](docs/screenshots/06-report-preview.png)

---

## Feature highlights

- **Authentication & roles** — cookie-based sessions (HMAC-signed), roles `ADMIN` / `QA` / `VIEWER`, per-user per-app access control.
- **Multi-app workspaces** — reports, dashboards, and options are scoped to a selected Adobe product.
- **Admin console** — manage users, apps, report dropdown options, and review an audit log.
- **Dashboards & charts** — KPI cards plus pass/fail trend, bug trend, and platform breakdown (Recharts).
- **Bulk Excel import** *(new)* — download a template, fill it offline, and import bugs, test cases, or device configs in bulk. Forgiving header/value parsing with inline warnings.
- **PDF export** — server-side render via `@react-pdf/renderer`.
- **Zero-setup local dev** — SQLite file, no Docker. Auto-switches to Postgres on Vercel.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router, Server Components, Route Handlers) |
| Language | TypeScript 5 |
| UI | React 18, Tailwind CSS 3, Radix UI primitives, `lucide-react` |
| Styling | shadcn-style primitives (`src/components/ui`), `class-variance-authority`, `tailwind-merge` |
| Charts | Recharts |
| Forms & validation | `react-hook-form` + `zod` |
| Spreadsheets | SheetJS (`xlsx`) — template generation + import parsing |
| ORM / DB | Prisma 5 → SQLite (local) / PostgreSQL (prod) |
| PDF | `@react-pdf/renderer` |
| Auth | Custom cookie session (HMAC via Node `crypto`) |
| Dates | `date-fns` |

---

## Architecture

Server Components read directly from Prisma; Route Handlers under `/api/*` handle writes. Auth is enforced server-side in the `(app)` layout group and per-app via access checks.

```
Browser
  │
  ├── /login ──POST /api/auth/login──► sets signed session cookie
  │
  ├── (app) layout  ── requireUser() / requireAppAccess(appId)
  │     ├── Server Components (dashboard, reports, preview, admin)
  │     │        └── read directly via Prisma
  │     └── Client form (report-form, bulk-import-controls)
  │              └── fetch() → /api/apps/[appId]/reports (POST)
  │                         → /api/reports/[id] (PUT / DELETE)
  │
  └── /api/reports/[id]/pdf ──► @react-pdf/renderer stream
                         Prisma Client ──► SQLite / Postgres
```

### Auth & access control (`src/lib/auth.ts`)
- `login()` verifies the password hash, sets an HMAC-signed `ars_session` cookie (8h), and writes a `LOGIN` audit entry.
- `requireUser()` redirects to `/login` when unauthenticated.
- `requireAdmin()` redirects non-admins away from the admin console.
- `requireAppAccess(appId)` enforces per-app access (admins bypass).

---

## Data model

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma). SQLite has no native enums, so enum-like fields are stored as strings and validated in code.

```
User ─< UserAppAccess >─ AdobeApp
User ─< Report                 AdobeApp ─< Report
                     Report ─< Bug
                            ├─< DeviceConfiguration
                            └─< TestResult
AdobeApp ─< ReportOption
User ─< AuditLog
```

| Model | Purpose | Notable fields |
| --- | --- | --- |
| `User` | Account / report author | `email` (unique), `passwordHash`, `role`, `active` |
| `AdobeApp` | A product workspace | `name`, `shortCode` (unique), `iconColor`, `active` |
| `UserAppAccess` | Per-user app grant | unique `(userId, appId)` |
| `Report` | One daily report (per app) | `appId`, `title`, `buildVersion`, `reportDate`, `status` |
| `Bug` | Bug in a report | `jiraId`, `status`, `priority` (P0–P4), `epvFlag`, `platform?`, `isNewToday` |
| `DeviceConfiguration` | Test machine spec | `platform`, `osVersion`, `processor`, `ram`, `notes?` |
| `TestResult` | One case across 3 platforms | `testcaseId`, `macIntelResult`, `macArmResult`, `windowsResult` |
| `ReportOption` | Configurable dropdown values | `appId?`, `type`, `label`, `value` |
| `AuditLog` | Activity trail | `action`, `entityType`, `entityId?`, `metadata` |

`Bug`, `DeviceConfiguration`, and `TestResult` cascade-delete with their parent `Report`.

### Domain vocabulary

| Type | Values |
| --- | --- |
| `Role` | `ADMIN`, `QA`, `VIEWER` |
| `ReportStatus` | `DRAFT`, `PUBLISHED` |
| `Platform` | `MAC_INTEL`, `MAC_ARM`, `WINDOWS` |
| `TestOutcome` | `PASS`, `FAIL`, `NA`, `UNTESTED` |
| `BugPriority` | `P0`–`P4` |

**Active bug** = a bug whose `status` is not `Closed` / `Resolved` / `Done` (case-insensitive).

---

## Route map

### Pages (`src/app`)
| Route | Purpose |
| --- | --- |
| `/login` | Sign-in form |
| `/apps` | App-workspace picker |
| `/apps/[appId]/dashboard` | Per-app KPI dashboard + charts |
| `/apps/[appId]/reports` | Per-app reports list |
| `/apps/[appId]/reports/new` | Create report (with Excel import) |
| `/apps/[appId]/reports/[id]` | Report preview |
| `/apps/[appId]/reports/[id]/edit` | Edit report (with Excel import) |
| `/admin` | Admin console home |
| `/admin/users` · `/admin/apps` · `/admin/options` · `/admin/audit` | Admin management screens |
| `/dashboard`, `/reports`, `/settings` | Legacy non-app-scoped screens (kept for compatibility) |

### API (`src/app/api`)
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/auth/login` · `/api/auth/logout` | Session create / destroy |
| `POST` | `/api/apps/[appId]/reports` | Create a report in an app |
| `GET`/`POST` | `/api/reports` | List / create (legacy) |
| `GET`/`PUT`/`DELETE` | `/api/reports/[id]` | Read / replace / delete a report |
| `POST` | `/api/reports/[id]/duplicate` | Clone a report |
| `GET` | `/api/reports/[id]/pdf` | Server-rendered PDF |
| `*` | `/api/admin/users` · `/api/admin/apps` · `/api/admin/options` | Admin CRUD |

On report update, children (`bugs`, `devices`, `testResults`) are deleted and recreated from the payload inside a single `prisma.$transaction`.

---

## Bulk Excel import

Implemented in [`src/lib/excel.ts`](./src/lib/excel.ts) (template generation + parsing, SheetJS loaded dynamically) and surfaced via [`src/components/report/bulk-import-controls.tsx`](./src/components/report/bulk-import-controls.tsx), wired into the three data sections of [`report-form.tsx`](./src/components/report/report-form.tsx).

### Template columns

**Bugs** (`bugs-import-template.xlsx`)
`Jira ID` · `Title` · `Status` · `Priority (P0-P4)` · `Platform` · `EPV (Yes/No)` · `New today (Yes/No)` · `Owner`

**Test results** (`tests-import-template.xlsx`)
`Testcase ID` · `Title` · `Suite / Label` · `Mac Intel` · `Mac ARM` · `Windows` *(each Pass / Fail / NA / Untested)*

**Device configs** (`devices-import-template.xlsx`)
`Platform` · `OS Version` · `Processor` · `RAM` · `Notes`

### Parsing rules (forgiving)
- Headers matched case/spacing-insensitively (parenthetical hints like `(P0-P4)` are ignored).
- **Platform**: `Mac ARM` / `MAC_ARM` / `arm` / `apple` / `silicon` → `MAC_ARM`; `Mac Intel` / `intel` / `mac` → `MAC_INTEL`; `windows` / `win` → `WINDOWS`.
- **Outcome**: `pass`/`p`/`ok` → PASS; `fail`/`f` → FAIL; `na` → NA; anything else/blank → UNTESTED.
- **Priority**: `P2` or `2` → P2; default P3.
- **Boolean**: `Yes`/`Y`/`true`/`1`/`x` → true.
- Blank rows are skipped. Rows missing required fields still import but produce an inline warning (e.g. *"Imported 12 bugs with 2 warning(s): Row 5: missing Jira ID"*) so they can be fixed in the grid before saving.

A ready-made `sample-100-testcases.xlsx` (100 realistic CCD test cases across 11 suites) is included at the repo root for trying the test-results import.

---

## Local development

No Docker, Postgres install, or accounts required. Storage defaults to a SQLite file at `prisma/dev.db`.

```bash
npm install        # installs deps + runs prisma generate (postinstall)
npm run setup      # creates the SQLite DB and seeds demo data
npm run dev        # http://localhost:3000
```

`.env` controls the database location (see `.env.example`):

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="local-adobe-report-studio-secret"
```

Re-seed any time with `npm run db:reset`.

> **Node.js**: this project targets Node 18.17+ / 20 LTS. If `node` isn't installed, install the latest LTS from nodejs.org (or via `nvm`/Homebrew) before running the commands above.

### Demo credentials (from the seed)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@adobereport.local` | `Admin@12345` |
| QA user | `qa.user@adobereport.local` | `User@12345` |

---

## Deployment (Vercel + Postgres)

Serverless functions can't write a SQLite file, so production uses PostgreSQL (Vercel/Neon recommended). [`scripts/prebuild.mjs`](./scripts/prebuild.mjs) handles everything at build time:

1. Detects a `postgres://` / `postgresql://` `DATABASE_URL` and flips the Prisma provider to `postgresql`.
2. Runs `prisma generate`.
3. Runs `prisma db push` to create tables (skipped if no DB URL, so the first deploy still succeeds).
4. Idempotently auto-seeds when the DB is empty.
5. Runs `next build`.

Steps: push to GitHub → import in Vercel → **Storage → Create Database → Neon (Postgres)** → redeploy.

---

## Available scripts

```bash
npm run dev          # Next.js dev server
npm run setup        # First-time DB create + seed
npm run db:push      # Apply schema changes to the DB
npm run db:seed      # Re-run the seed
npm run db:reset     # Drop everything and reseed
npm run db:studio    # Visual DB browser (Prisma Studio)
npm run build        # Production build (prebuild.mjs then next build)
npm run start        # Run the production build
npm run lint         # ESLint
```

---

## Where to extend

| Want to… | Edit |
| --- | --- |
| Add a column to a model | `prisma/schema.prisma` → `npm run db:push` |
| Change valid enum values | `src/lib/types.ts` + `src/lib/validators.ts` |
| Adjust Excel templates / parsing | `src/lib/excel.ts` |
| Add a chart | `src/components/charts/trend-charts.tsx` |
| Change the PDF template | `src/lib/pdf-document.tsx` |
| Add a new app-scoped page | `src/app/(app)/apps/[appId]/your-page/page.tsx` |
| Tweak auth / access rules | `src/lib/auth.ts` |
| Add an admin screen | `src/app/(app)/admin/...` + `src/app/api/admin/...` |
