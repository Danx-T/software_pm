# Milestone 2 — Effort & Cost Estimation

**Project:** ClubHub (`CLUBHUB-001`)  
**WBS Work Package:** `1.1.2` — Planning Baseline (Milestone 2)  
**Lead Author:** Danyal TUNÇ (`DT`)

---

## 3.1 Agile Estimation: Story Points, Planning Poker & Sprint Plan

Aligned with Charter §3.11 (Scrum with 2-week sprints), every Work Package is sized in relative Story Points using the modified Fibonacci sequence (`1, 2, 3, 5, 8, 13, 21`) capturing **Volume**, **Complexity**, and **Uncertainty**. Using `4.1.1` (Club Profiles, 9h) as a **3-point reference anchor**, the 17 Work Packages total **88 Story Points**. Simultaneous-reveal **Planning Poker** was used to prevent anchoring bias.

### Table 3.1: Planning Poker Consensus Log (Divergent Work Packages)

| WBS ID | Work Package | Initial Votes | Agreed | Technical Rationale & Debate Outcome |
| --- | --- | --- | ---: | --- |
| **`3.2.1`** | Auth, 3-Role RBAC & KVKK Consent | `DT: 5, DD: 5, MT: 13` | **8 SP** | MT flagged Supabase RLS rules and KVKK deletion cascade; squad settled on 8 SP and planned a 3-member build. |
| **`4.2.1`** | Survey Builder, Publish & Responses | `DT: 5, DD: 8, MT: 13` | **8 SP** | Debate surfaced 3-question-type JSONB schema and DB unique constraint for single response per student; excluded advanced analytics. |
| **`4.3.1`** | Event Creation, Reg. & Attendance | `DT: 8, DD: 5, MT: 5` | **5 SP** | DT initially feared complex scheduling logic; team confirmed MVP excludes room booking/approvals, converging on 5 SP. |
| **`4.4.1`** | Summary Reports & CSV Export | `DT: 3, DD: 8, MT: 5` | **5 SP** | DD worried about UTF-8 Turkish character rendering in Excel CSV; MT confirmed UTF-8 BOM fix takes <1h, settling on 5 SP. |
| **`5.1.1`** | Functional, RBAC & Integration Tests | `DT: 5, DD: 5, MT: 8` | **8 SP** | Squad recognized testing 3 roles across all 6 modules and responsive breakpoints warrants a full 8 SP squad QA pass. |

### Table 3.2: Strictly Non-Overlapping 2-Week Sprint Plan & Reserve Policy

Charter §3.8 sets a fixed **180 person-hour time-box** (60h/member, baseline cap 6.0h/week per member), averaging **5.33h/week** in Weeks 5–13 with ~0.67h/week built-in slack plus an **18-hour (10%) contingency reserve**. Projected average velocity across Sprints 1–4 is **16.2 SP per 2-week sprint**.

| Period / Sprint | WBS Packages | Goal & Exact Milestone Gate | SP | Effort |
| --- | --- | --- | ---: | ---: |
| **Initiation (Wks 1–4)** (D0–D20) | `1.1.1`, `2.1.1`, `3.1.1` | Charter, Scope Baseline, Backlog Setup & Early Continuous Staging CI/CD (M1 at D20) | 15 SP | 36h |
| **Sprint 1 (Wks 5–6)** (D20–D30) | `1.1.2`, `2.2.1`, `2.2.2` | Planning Baseline (M2 draft; FNLT D35), 7-Table DB Schema/KVKK & UI Wireframes | 15 SP | 30h |
| **Sprint 2 (Wks 7–8)** (D30–D40) | `3.2.1`, `4.1.1`, `4.1.2` | Auth, 3-Role RBAC/KVKK Consent, Club Profiles & Membership Workflow (Arch Freeze D40) | 16 SP | 30h |
| **Sprint 3 (Wks 9–10)** (D40–D50) | `4.2.1`, `4.3.1`, `4.4.1` | Survey Engine, Events/Attendance & Integrated Reports/CSV (All 6 Modules D50) | 18 SP | 30h |
| **Sprint 4 (Wks 11–12)** (D50–D60) | `5.1.1`, `6.1.1`, `5.2.1` | Functional/RBAC Testing, Prod Cutover/User Guide & Live Pilot Trials (Pilot Done D60) | 16 SP | 30h |
| **Closure (Wk 13)** (D60–D65) | `6.2.1` | Final IEEE Project Documentation & Live Team Oral Defense (M3 at D65) | 5 SP | 15h |
| **Cross-Sprint LOE (Wks 5–13)** (D20–D65) | `1.2.1` | Ongoing Sprint Governance, CCB Tracking, Git SCM Audit & EVM (1.0h/wk squad) | 3 SP | 9h |
| **TOTAL PROJECT BACKLOG** | **Sprints 1–4 Avg. Velocity = 16.2 SP / 2-Week Sprint** | **17 Work Packages** | **88 SP** | **180h** |

---

## 3.2 Algorithmic Sizing: Function Point (FP) Analysis

To avoid the language-dependent LOC Productivity Paradox, user-facing software functionality is measured using **Albrecht's Function Point Analysis** across all five information domains.

### Table 3.3: Unadjusted Function Point (UFP) Count Across 5 Domains

| Information Domain | Simp. | Avg. | Cplx. | Sub. | Mapped ClubHub Capabilities (§4.1) |
| --- | --- | --- | --- | ---: | --- |
| **External Inputs (EI)** | `4×3` | `6×4` | `2×6` | **48** | Signup+KVKK, Login, Club CRUD, Board Assign, Membership App, Approve/Reject, Create Survey, Submit Survey, Event CRUD, Event Reg/Cancel, Mark Attendance, Delete Account |
| **External Outputs (EO)** | `1×4` | `2×5` | `1×7` | **21** | Event Participation Summary, Survey Results Aggregation, Membership List CSV Export, Staff Cross-Club Report |
| **External Inquiries (EQ)** | `2×3` | `3×4` | `0×6` | **18** | Browse Club Directory, View Member Roster, View Active Surveys, View Event List, View My Memberships/Registrations |
| **Internal Logical Files (ILF)** | `2×7` | `4×10` | `1×15` | **69** | 7 PostgreSQL tables: `users`, `clubs`, `memberships`, `surveys` (JSONB questions), `survey_responses`, `events`, `event_registrations` |
| **External Interface Files (EIF)** | `1×5` | `0×7` | `0×10` | **5** | Supabase Managed Auth Service (external identity/JWT provider read by ClubHub) |
| **Unadjusted Function Points (UFP)** | | | | **161** | **29 functional components across 6 MVP modules** |

### Table 3.4: 14 Value Adjustment Factors (VAF — Rated 0 to 5)

| ID | General System Characteristic | Val | ID | General System Characteristic | Val |
| --- | --- | ---: | --- | --- | ---: |
| **F1** | Data Communications (REST JSON API between React SPA, Node.js, Supabase) | 3 | **F2** | Distributed Data Processing (Client-server split with managed cloud PostgreSQL) | 2 |
| **F3** | Performance Objectives (<1 min registration, <5 min survey) | 2 | **F4** | Heavily Used Configuration (Low pilot concurrency on free-tier hosting) | 1 |
| **F5** | Transaction Rate (Moderate bursts during club fairs or event sign-ups) | 2 | **F6** | Online Data Entry (All forms entered online) | 4 |
| **F7** | End-User Efficiency (AC2 <5 min, AC3 <1 min, ≥80% satisfaction) | 4 | **F8** | Online Update (Real-time DB updates for memberships, attendance, responses) | 3 |
| **F9** | Complex Processing (Standard CRUD, role checks, count/avg summaries; no AI) | 1 | **F10** | Reusability (Reusable React form/table components & modular Express routers) | 2 |
| **F11** | Installation Ease (Browser-only web app on free cloud host) | 3 | **F12** | Operational Ease (Managed PostgreSQL dashboard & auth via Supabase) | 3 |
| **F13** | Multiple Sites (Desktop & mobile browsers on/off campus) | 2 | **F14** | Facilitate Change (Modular 6-domain structure) | 2 |
| | **Sum of 14 Value Adjustment Factors (Σ Fi)** | **34** | | | |

**Adjusted Function Points & KLOC Conversion:**
- `VAF = 0.65 + (0.01 × 34) = 0.99`
- `Adjusted FP = 161 × 0.99 = 159.39 FP`
- Estimated Custom Code Size (React + Node.js + Supabase BaaS gearing ≈ 20 LOC/FP):
  `KLOC = (159.39 × 20) / 1,000 = 3.19 KLOC (~3,188 net custom LOC)`

---

## 3.3 Basic COCOMO (Organic Mode) & Reconciliation with the 180h Time-Box

ClubHub fits **Basic COCOMO Organic Mode** (`a_b = 2.4`, `b_b = 1.05`, `c_b = 2.5`, `d_b = 0.38`):

1. **Effort (E):** `2.4 × (3.19)^1.05 = 8.11 Person-Months` (≈ **1,297 traditional hours** at 160h/PM)
2. **Duration (D):** `2.5 × (8.11)^0.38 = 5.54 Months`
3. **Average Staffing:** `E / D = 1.46 FTE`

**Reconciliation of the 180h Time-Box vs. COCOMO Estimate (7.2× Gap):**
The 180 person-hour budget is a fixed academic time-box inherited from Charter §3.8 (60h/member across 13 weeks), and the MVP scope was deliberately trimmed to fit inside it. Boehm's 1981 model assumes bespoke, full-scratch commercial engineering without modern BaaS (Supabase Auth/PostgreSQL) or React UI libraries. Even with modern reuse, this gap highlights a genuine underestimation risk, formally tracked as critical **Risk `R-02`**.

---

## 3.4 Project Effort & Cash Budget Summary

| Budget Component | Basis (Charter §3.5 & §3.8) | Effort | Cash Cost |
| --- | --- | ---: | ---: |
| **Direct Effort Baseline (WBS 1.0–6.0)** | 17 Work Packages (`DT` 60h, `DD` 60h, `MT` 60h) | 180h | 0 TRY |
| **Contingency Reserve (10%)** | PM-approved temporary overrun / slack buffer (§3.5) | 18h | 0 TRY |
| **Infrastructure & Tools** | Supabase, GitHub, GitHub Projects & Web Host Free Tiers | — | 0 TRY |
| **TOTAL AUTHORIZED EFFORT CEILING** | **180h Baseline + 18h Contingency Reserve** | **198h** | **0 TRY** |
