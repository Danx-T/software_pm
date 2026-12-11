# KVKK Data Minimization Map, Deletion Cascade & RLS Matrix

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.2.1` — Database Schema, ERD, RLS Policies & KVKK Privacy Design |
| **Lead Author** | Muhammed Taha ŞEN (`MT`) |
| **SQL File** | `database/002_rls_and_kvkk.sql` |
| **Compliance Targets** | `AC5` (3-Role RBAC), `AC7` (KVKK), Risks `R-04` & `R-06` |

---

## 1. KVKK Minimum Personal Data Map

ClubHub strictly follows **data minimization** (Turkish Personal Data Protection Law — KVKK). No national ID (TCKN), phone number, student ID number, address, date of birth, or profile photo is collected.

| Table | Personal Data Columns Stored | Legal Basis / Purpose | EU Hosting Region |
| --- | --- | --- | --- |
| `users` | `full_name`, `email`, `kvkk_consent`, `kvkk_consent_at` | Account identity, club rosters, explicit KVKK consent audit | Supabase `eu-central-1` |
| `clubs` | None (only `created_by` UUID ref) | Public campus club directory | Supabase `eu-central-1` |
| `memberships` | `user_id` FK, `status`, `applied_at`, `joined_at` | Club application and active member roster | Supabase `eu-central-1` |
| `surveys` | None (`is_anonymous` flag displayed clearly to students) | Club feedback configuration | Supabase `eu-central-1` |
| `survey_responses` | `user_id` FK (enforces 1-response lock; never exposed when `is_anonymous = true`), `answers` | Survey aggregation | Supabase `eu-central-1` |
| `events` | None (only `created_by` UUID ref) | Campus event schedule | Supabase `eu-central-1` |
| `event_registrations` | `user_id` FK, `status`, `attended` | Event registration and attendance tracking | Supabase `eu-central-1` |

---

## 2. Self-Service Account Deletion Cascade (`AC7`)

When a user confirms **"Delete My Account"** (`DELETE /api/auth/account`), the backend invokes `public.erase_user_personal_data(user_id)` followed by Supabase Auth user deletion:

| Table | Deletion Action | Result |
| --- | --- | --- |
| `event_registrations` | `DELETE WHERE user_id = target` | All personal event sign-ups & attendance erased |
| `memberships` | `DELETE WHERE user_id = target` | All personal club applications & memberships erased |
| `survey_responses` | `DELETE WHERE user_id = target` | All user-linked survey submissions erased |
| `clubs`, `surveys`, `events`, `memberships.reviewed_by` | `SET created_by / reviewed_by = NULL` | Club content remains intact without personal identifier |
| `public.users` & `auth.users` | `DELETE` | Name, email, password hash, and session tokens permanently erased |

---

## 3. 3-Role RLS & RBAC Access Matrix (`AC5` / Risk `R-06`)

| Resource / Action | `student` | `board_member` | `staff` |
| --- | --- | --- | --- |
| View active clubs (Directory) | Allow | Allow | Allow |
| Create/edit clubs & assign board members | **Deny (403)** | **Deny (403)** | **Allow** |
| Apply to club / view own memberships | Allow | Allow | Allow |
| Approve/reject/deactivate club members | **Deny (403)** | **Own club only** | Read-only summary |
| Create/publish surveys & view summaries | **Deny (403)** | **Own club only** | Read-only summary |
| Submit published survey (once) | Allow | Allow | Allow |
| Create/edit events & mark attendance | **Deny (403)** | **Own club only** | Read-only summary |
| Register/cancel own event attendance | Allow | Allow | Allow |
| Export CSV member list | **Deny (403)** | **Own club only** | **All clubs** |
| Delete own account & PII | Allow | Allow | Allow |
