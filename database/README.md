# ClubHub Database Migrations (Supabase EU — PostgreSQL)

**WBS Work Packages:** `2.2.1` (Design) & `3.2.1` (Apply & Verify — Commit `#15`)  
**Target Region:** `eu-central-1` (Frankfurt, KVKK Compliance)

---

## Migration Order

Run the SQL scripts in order inside **Supabase Dashboard → SQL Editor**:

1. **`001_initial_schema.sql`** — Creates the 7 core tables (`users`, `clubs`, `memberships`, `surveys`, `survey_responses`, `events`, `event_registrations`), unique constraints, indexes, and `updated_at` triggers.
2. **`002_rls_and_kvkk.sql`** — Enables Row-Level Security (RLS) on all 7 tables, creates `SECURITY DEFINER` role/club helper functions, applies 3-role & club-level isolation policies (`AC5` / `R-06`), and adds `erase_user_personal_data()` (`AC7` / `R-04`).

---

## Live Verification

After applying both SQL files in Supabase, verify all 7 tables and RLS protection from the backend:

```bash
cd backend
npm run db:verify
```

Expected output: `[OK]` for all 7 tables and RLS check on `public.users`.
