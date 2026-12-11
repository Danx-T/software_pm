# Continuous Staging Deployment Guide (Vercel + Render + Supabase EU)

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `3.1.1` — GitHub Repo Setup, Scaffolding, Supabase & Early Staging Deploy |
| **Lead** | Muhammed Taha ŞEN (`MT`) |
| **Target Branch** | `dev` (auto-deploys on every merged Pull Request) |

---

## 1. Architecture & Free-Tier Hosting (0 TRY Cost)

- **Frontend (React + Vite):** Deployed on **Vercel** (`Root Directory: frontend`, SPA rewrites via `frontend/vercel.json`, automatic HTTPS).
- **Backend (Node.js + Express):** Deployed on **Render** (`render.yaml`, `Root Directory: backend`, EU Frankfurt region, health check `/api/health`, automatic HTTPS).
- **Database & Auth:** **Supabase** Free Tier in EU (`eu-central-1`, KVKK compliance).
- **CI Verification:** GitHub Actions (`.github/workflows/ci-staging.yml`) validates backend syntax and builds the frontend on every PR and push to `dev` / `main`.

---

## 2. Backend Staging Setup (Render)

1. Connect the `Danx-T/software_pm` GitHub repository in Render (**New → Blueprint** using `render.yaml`, or **New Web Service** on branch `dev`, Root Directory `backend`, Region `Frankfurt (EU Central)`).
2. Configure the following Environment Variables in Render:
   - `NODE_ENV=production`
   - `FRONTEND_URL=<your-vercel-staging-url>`
   - `SUPABASE_URL=<supabase-eu-project-url>`
   - `SUPABASE_ANON_KEY=<supabase-publishable-key>`
   - `SUPABASE_SERVICE_ROLE_KEY=<supabase-secret-key>`
   - `SUPABASE_REGION=eu-central-1`
3. Verify the live staging API responds with HTTP `200` and `"connected": true` at:
   `https://<render-service>.onrender.com/api/health`

---

## 3. Frontend Staging Setup (Vercel)

1. Import `Danx-T/software_pm` in Vercel (**Root Directory:** `frontend`, **Framework Preset:** Vite, **Production/Staging Branch:** `dev`).
2. Add Environment Variables:
   - `VITE_API_BASE_URL=https://<render-service>.onrender.com/api`
   - `VITE_SUPABASE_URL=<supabase-eu-project-url>`
   - `VITE_SUPABASE_ANON_KEY=<supabase-publishable-key>`
3. Every Pull Request merged into `dev` automatically triggers a new HTTPS staging deploy.

---

## 4. Risk `R-08` Weekly Activity Reminder

Supabase Free Tier may pause after 7 days of inactivity. From Week 4 onward, open the staging URL or hit `GET /api/health` at least once per week to keep the database active.
