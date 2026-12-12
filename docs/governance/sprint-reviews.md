# Sprint Review Notes (WBS 1.2.1)

**Project:** ClubHub (`CLUBHUB-001`)  
**Governance Lead:** Danyal TUNÇ (`DT`)  
**Contributors:** Devran DUMAN (`DD`), Muhammed Taha ŞEN (`MT`)

---

## Sprint 1 Review — Weeks 5–6 (Days 20–30)

- **Sprint Goal:** Complete Milestone 2 Planning Baseline (`1.1.2`), 7-table PostgreSQL Schema + RLS + KVKK design (`2.2.1`), and Desktop/Mobile Wireframes + React Component Map (`2.2.2`).
- **Planned vs. Completed:** `15 SP / 30h` planned → **`15 SP / 30h` completed (100%)**.

### Completed Work Packages & Pull Requests

| WBS ID | Deliverable | Lead | Linked Issue | Merged PR | Status |
| --- | --- | --- | --- | --- | --- |
| `1.1.2` | WBS, Dictionary, Effort Estimation, PERT/CPM, Gantt & Risk Register | `DT` | `#4` (Closed) | `PR #19` (`docs/1.1.2-m2-baseline → dev`) | Done |
| `2.2.1` | 7-Table SQL Schema, ERD, RLS Policies & KVKK Deletion Rules | `MT` | `#5` (Closed) | `PR #20` (`feat/2.2.1-database-design → dev`) | Done |
| `2.2.2` | Responsive Desktop/Mobile Wireframes & React Page/Component Map | `DD` | `#6` (Closed) | `PR #21` (`docs/2.2.2-ui-wireframes → dev`) | Done |

### Board, CI & Risk Check

- **GitHub Projects Board:** All 6 columns (`Product Backlog → Done`) active; Initiation (`1.1.1`, `2.1.1`, `3.1.1`) and Sprint 1 (`1.1.2`, `2.2.1`, `2.2.2`) cards verified in `Done`.
- **CI / Staging Pipeline:** GitHub Actions CI green on `dev` (`backend` syntax check + `frontend` Vite build passing).
- **Key Risks Monitored:** `R-01` (weekly load kept ≤6.0h/member), `R-03` (0 out-of-scope additions), `R-04` (KVKK data minimization verified across all 7 SQL tables), `R-08` (Supabase EU health check verified active).
- **Readiness for Sprint 2:** Schema SQL, RLS policies, and UI component specs are signed off; squad is ready to start full-stack implementation (`3.2.1`, `4.1.1`, `4.1.2`).

---

## Sprint 2 Review & Architecture Freeze — Weeks 7–8 (Days 30–40)

- **Sprint Goal:** Deliver core infrastructure & first 3 working MVP modules (`3.2.1` Auth/3-Role RBAC/KVKK, `4.1.1` Club Management, `4.1.2` Membership Flow) and pass the **Week 8 Architecture Freeze Gate**.
- **Planned vs. Completed:** `16 SP / 30h` planned → **`16 SP / 30h` completed (100%)**.
- **Milestone 2 Confirmation (Week 7 / Day 35):** Milestone 2 Planning Baseline (`WBS 1.1.2`) submitted on schedule (`AC8` on track).

### Completed Work Packages & Pull Requests

| WBS ID | Deliverable | Lead | Linked Issue | Merged Branch | Status |
| --- | --- | --- | --- | --- | --- |
| `3.2.1` | 7 SQL Tables + RLS Applied to Supabase EU, Auth/RBAC Middleware, KVKK Signup/Delete & Role UI | `MT` | `#7` (Closed) | `feat/3.2.1-auth-rbac → dev` | Done |
| `4.1.1` | Club Profile CRUD, Staff Board Assignment API, Route Locks, 5 Seeded Clubs & Directory/Staff UI | `DT` | `#8` (Closed) | `feat/4.1.1-club-profiles → dev` | Done |
| `4.1.2` | Membership Apply/Review/Deactivate API, Duplicate Guard, State Machine, E2E Flow Test & Queue UI | `DD` | `#9` (Closed) | `feat/4.1.2-membership-flow → dev` | Done |

### Architecture Freeze Decision (Week 8 / Day 40 Gate)

- **Frozen Database Schema:** All 7 PostgreSQL tables (`users`, `clubs`, `memberships`, `surveys`, `survey_responses`, `events`, `event_registrations`) and RLS policies are live and verified on Supabase EU (`eu-central-1`). No breaking schema changes are permitted in Sprints 3–4 without CCB review.
- **Frozen Security & KVKK Architecture:** Supabase Managed Auth JWT verification, 3-role RBAC middleware (`student`, `board_member`, `staff`), club-level isolation (`board_club_id`), KVKK consent logging, and self-service account erasure (`erase_user_personal_data`) passed live E2E verification (`AC5`, `AC7`).
- **Frozen Frontend Architecture:** React 18 + Vite + React Router v6 + `AuthContext` + responsive role-based `Navbar` and `ProtectedRoute` passing CI builds cleanly.
- **Readiness for Sprint 3:** Squad splits cleanly into two parallel tracks (`MT + DD` on `4.2.1` Survey Engine; `DT + DD` on `4.3.1` Events & Attendance) before converging on `4.4.1` Reports & UTF-8 BOM CSV Export.

---

## Sprint 3 Review & "All 6 Modules Complete" Gate — Weeks 9–10 (Days 40–50)

- **Sprint Goal:** Deliver the remaining 3 MVP modules (`4.2.1` Survey Engine, `4.3.1` Events & Attendance, `4.4.1` Summary Reports & UTF-8 BOM CSV Export) and pass the **Week 10 All 6 Modules Complete Gate** (`Day 50`).
- **Planned vs. Completed:** `18 SP / 30h` planned → **`18 SP / 30h` completed (100%)**.
- **Scope Discipline (`R-03`):** Zero out-of-scope features added; all 8 §4.5 exclusions respected.

### Completed Work Packages & Pull Requests

| WBS ID | Deliverable | Lead | Linked Issue | Merged Branch | Status |
| --- | --- | --- | --- | --- | --- |
| `4.2.1` | 3-Type JSONB Survey Creation, Publish, Single-Response Lock, Summary API & Dynamic Builder / Student Form UI | `MT` | `#10` (Closed) | `feat/4.2.1-survey-engine → dev` | Done |
| `4.3.1` | Direct Event Creation, 1-Click Registration/Cancel, Attendance Checklist API & Full UI | `DT` | `#11` (Closed) | `feat/4.3.1-events-attendance → dev` | Done |
| `4.4.1` | Live Board/Staff Reporting Queries, UTF-8 BOM Excel CSV Export & Summary Reports UI | `DD` | `#12` (Closed) | `feat/4.4.1-reports-csv → dev` | Done |

### Risk `R-05` Pilot Testing Readiness (Week 10 Checkpoint)

- Per Risk `R-05`, pilot usability trials in Week 12 (`WBS 5.2.1`) will be conducted with club board officers (`≥3` for `AC2`) and students / SEN4100 classmates (`≥5` for `AC3`) once the production pilot URL and End-User Guide (`WBS 6.1.1`) are live.
- **Readiness for Sprint 4:** Feature freeze takes effect! No new features will be added in Weeks 11–12; squad transitions strictly to QA & 3-Role RBAC security testing (`5.1.1`), production cutover & End-User Guide (`6.1.1`), and live pilot usability trials (`5.2.1`).
