# Deploy Adobe Report Studio to Vercel

Repo: **https://github.com/BalaXDA/Adobe-Report-Studio**

This app uses **SQLite locally** but **PostgreSQL on Vercel**. The build script (`scripts/prebuild.mjs`) switches Prisma automatically when `DATABASE_URL` is a Postgres URL.

---

## Step 1 — Push code to GitHub

```bash
cd "/Users/admin/Desktop/Open codex/Adobe Report Studio"
git push -u origin main
```

If push fails, sign in to GitHub (PAT or SSH) first.

---

## Step 2 — Import the repo in Vercel

1. Open **https://vercel.com/new**
2. Sign in with the same GitHub account (`BalaXDA`)
3. Click **Import** next to `Adobe-Report-Studio`
4. Keep defaults:
   - **Framework:** Next.js (auto-detected)
   - **Build command:** `npm run build`
   - **Install command:** `npm install`
5. Click **Deploy** (first deploy may succeed but data routes will fail until the database is added)

---

## Step 3 — Add PostgreSQL (required)

SQLite does not work on Vercel serverless. Add Postgres:

1. In the Vercel project → **Storage** tab
2. **Create Database** → choose **Neon** (Postgres, free tier)
3. Link it to this project

Vercel injects `DATABASE_URL` into Production, Preview, and Development.

---

## Step 4 — Set `AUTH_SECRET`

1. Project → **Settings** → **Environment Variables**
2. Add:

| Name | Value | Environments |
| --- | --- | --- |
| `AUTH_SECRET` | A long random string (e.g. `openssl rand -hex 32`) | Production, Preview, Development |

`DATABASE_URL` should already exist from Neon.

---

## Step 5 — Redeploy

1. **Deployments** → latest deployment → **⋯** → **Redeploy**
2. Or push a new commit to `main`

On redeploy, `scripts/prebuild.mjs` will:

1. Switch Prisma to `postgresql`
2. Run `prisma generate`
3. Run `prisma db push` (create tables)
4. Auto-seed demo data if the DB is empty
5. Build Next.js

---

## Step 6 — Open the app

After a successful deploy, open your `*.vercel.app` URL.

**Demo login (from seed):**

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@adobereport.local` | `Admin@12345` |
| QA | `qa.user@adobereport.local` | `User@12345` |

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Build fails on Prisma | Ensure `DATABASE_URL` is set and starts with `postgres://` or `postgresql://` |
| App loads but APIs return 500 | Redeploy after adding Neon + `AUTH_SECRET` |
| PDF export times out | `vercel.json` already sets `maxDuration: 30` for the PDF route |
| Empty app after deploy | Redeploy once; seed runs only when the DB has no users |
| Wrong repo imported | Use `BalaXDA/Adobe-Report-Studio` (not `-Adobe-Report-Studio`) |

---

## Optional — deploy from CLI

```bash
npm i -g vercel
vercel login
vercel link
vercel env add AUTH_SECRET
vercel --prod
```

You still need Neon Postgres linked in the Vercel project dashboard for production data.
