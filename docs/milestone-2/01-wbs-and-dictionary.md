# Milestone 2 — Work Breakdown Structure (WBS) & WBS Dictionary

| Field | Value |
| --- | --- |
| **Project** | ClubHub: Survey, Membership and Participation Management Platform for Student Clubs (`CLUBHUB-001`) |
| **Course** | SEN4100 — Software Project Management (Haliç University) |
| **WBS Work Package** | `1.1.2` — Planning Baseline (Milestone 2) |
| **Lead Author** | Danyal TUNÇ (`DT`, `23091390009`) |
| **Contributors** | Devran DUMAN (`DD`, `22092090021`), Muhammed Taha ŞEN (`MT`, `22092090030`) |
| **Sponsor / Instructor** | Asst. Prof. M. Fatih Mintaş |

---

## 1. Executive Summary

This Milestone 2 baseline translates the approved ClubHub Project Charter and Scope Statement (Milestone 1) into a formal engineering plan covering scope decomposition, effort estimation, chronological scheduling, and risk management. Consistent with Charter §3.11, ClubHub follows **Scrum with four non-overlapping 2-week sprints** using a React frontend, Node.js API, and Supabase (PostgreSQL) backend.

- **17 Work Packages:** 100% Scope, 9–15h each (strict 8/80 Rule)
- **180 Person-Hours / 88 Story Points:** 60h per member (≤6.0h/week cap; ~5.33h/week avg in Weeks 5–13) + 18h (10%) contingency reserve, **0 TRY** direct cash cost
- **65 Working Days (13 Weeks):** Verified Critical Path (13 nodes, Slack = 0, PERT σ = 3.02 days)
- **10 Risks:** 4 Red, 4 Yellow, 2 Green across all 4 Software Risk Taxonomy categories

---

## 2. Work Breakdown Structure (WBS)

### 2.1 Decomposition Rules Verification (100% Rule & 8/80 Rule)

The ClubHub WBS is a deliverable-oriented hierarchical decomposition across **four levels**: Level 1 (Project), Level 2 (6 Control Accounts), Level 3 (14 Deliverables), and Level 4 (17 Work Packages).

- **100% Rule:** Captures 100% of Product Scope (`3.1.1`–`4.4.1`, covering infrastructure, early staging CI/CD, and all 6 MVP modules) and 100% of Project Scope (PM governance, requirements/backlog, DB/UI design, functional & pilot QA, production cutover, user guide, and IEEE closure). All Out-of-Scope items (§4.5) are excluded.
- **8/80 Rule:** Every leaf Work Package is sized between **9 hours and 15 hours** (strictly within the 8-to-80-hour rule).
- **Single ID Scheme:** Work Package codes (`1.1.1`–`6.2.1`) remain identical across the WBS Tree, WBS Dictionary, Sprint Plan, PERT/CPM Table, AON Network, Gantt Chart, Risk Register, and GitHub Projects board.

### Table 2.1: WBS Effort & Story Point Roll-Up by Control Account

| Level 2 Control Account | Included Work Packages | WPs | Effort | Share | Story Pts |
| --- | --- | ---: | ---: | ---: | ---: |
| **1.0 Project Management** | `1.1.1`, `1.1.2`, `1.2.1` | 3 | 31h | 17.2% | 13 SP |
| **2.0 Requirements & Design** | `2.1.1`, `2.2.1`, `2.2.2` | 3 | 32h | 17.8% | 15 SP |
| **3.0 Core Infrastructure** | `3.1.1`, `3.2.1` | 2 | 24h | 13.3% | 13 SP |
| **4.0 Core MVP Modules** | `4.1.1`, `4.1.2`, `4.2.1`, `4.3.1`, `4.4.1` | 5 | 48h | 26.7% | 26 SP |
| **5.0 QA & Pilot Testing** | `5.1.1`, `5.2.1` | 2 | 21h | 11.7% | 13 SP |
| **6.0 Deployment & Closure** | `6.1.1`, `6.2.1` | 2 | 24h | 13.3% | 8 SP |
| **TOTAL BASELINE SCOPE (100% Rule)** | **6 Control Accounts • 14 Deliverables** | **17** | **180h** | **100.0%** | **88 SP** |

---

### 2.2 Visual WBS Hierarchy Tree

```text
0.0 ClubHub: Student Club Management Platform (180h | 88 SP | +18h Reserve)
├── 1.0 Project Management (31h | 17.2% | 13 SP)
│   ├── 1.1 Initiation & Planning
│   │   ├── 1.1.1 Initiation, Charter & Scope (M1) — 12h | 5 SP | DT
│   │   └── 1.1.2 WBS, Estimation, Schedule & Risk (M2) — 10h | 5 SP | DT
│   └── 1.2 Governance & Control
│       └── 1.2.1 Sprint Governance, SCM Audit & EVM — 9h | 3 SP | DT+All [LOE]
├── 2.0 Requirements & Design (32h | 17.8% | 15 SP)
│   ├── 2.1 Requirements & Backlog
│   │   └── 2.1.1 Board Interviews & Product Backlog — 12h | 5 SP | DD
│   └── 2.2 System & UI Design
│       ├── 2.2.1 DB Schema (7 Tables), ERD & KVKK — 10h | 5 SP | MT
│       └── 2.2.2 Responsive UI/UX Wireframes — 10h | 5 SP | DD
├── 3.0 Core Infrastructure (24h | 13.3% | 13 SP)
│   ├── 3.1 DevOps & Staging CI/CD
│   │   └── 3.1.1 Repo, Supabase & Early Staging Deploy — 12h | 5 SP | MT
│   └── 3.2 Auth, RBAC & KVKK
│       └── 3.2.1 Auth, 3-Role RBAC & KVKK Consent — 12h | 8 SP | MT+All
├── 4.0 Core MVP Modules (48h | 26.7% | 26 SP)
│   ├── 4.1 Club & Membership
│   │   ├── 4.1.1 Club Profiles & Board Assignment — 9h | 3 SP | DT+All
│   │   └── 4.1.2 Membership Apps, Approvals & List — 9h | 5 SP | DD+All
│   ├── 4.2 Survey Engine
│   │   └── 4.2.1 Survey Builder, Publish & Responses — 11h | 8 SP | MT+DD
│   ├── 4.3 Events & Attendance
│   │   └── 4.3.1 Event Creation, Reg. & Attendance — 10h | 5 SP | DT+DD
│   └── 4.4 Reporting & CSV
│       └── 4.4.1 Summary Reports & CSV Export — 9h | 5 SP | DD+All
├── 5.0 QA & Pilot Testing (21h | 11.7% | 13 SP)
│   ├── 5.1 Verification Testing
│   │   └── 5.1.1 Functional, RBAC & Integration Tests — 12h | 8 SP | MT+All
│   └── 5.2 Pilot Validation
│       └── 5.2.1 Live Pilot Usability Testing & Fixes — 9h | 5 SP | DD+All
└── 6.0 Deployment & Closure (24h | 13.3% | 8 SP)
    ├── 6.1 Production Release
    │   └── 6.1.1 Prod Release Cutover & User Guide — 9h | 3 SP | DT+All
    └── 6.2 Final Closure (M3)
        └── 6.2.1 IEEE Final Docs & Oral Defense (M3) — 15h | 5 SP | DD+All
```

---

### 2.3 Complete WBS Dictionary (All 17 Work Packages)

| WBS ID & Split | Work Package Name & Scope Description | Deliverable & Predecessor | Acceptance Criteria (Definition of Done) |
| --- | --- | --- | --- |
| **`1.1.1`**<br>Lead: `DT`<br>12h (5 SP)<br>`DT:12h` | **Project Initiation, Stakeholder Analysis, Charter & Scope Baseline (Milestone 1)**<br>Author Concept Proposal, Stakeholder Register (9 stakeholders), Power-Interest Grid, 11-section Project Charter (§§3.1–3.11), Scope Statement, and TELOS Feasibility Review. | **Deliverable:** Milestone 1 Report (PDF) & Approved Scope Baseline<br>**Pred:** Start | All 11 Charter sections (§§3.1–3.11), ≥6 stakeholders, TELOS review, and Scope Exclusions verified and submitted by Week 4. |
| **`1.1.2`**<br>Lead: `DT`<br>10h (5 SP)<br>`DT:10h` | **Planning Baseline: WBS & Dictionary, Effort Estimation, PERT/CPM, Gantt & Risk Register (Milestone 2)**<br>Build 100%-rule WBS and Dictionary, compute Story Points and FP/COCOMO estimates, construct PERT/CPM network, Baseline Gantt chart, and Risk Register. | **Deliverable:** Milestone 2 Planning Document (PDF)<br>**Pred:** `2.1.1` | Zero 8/80 violations, verified CPM calculations, ≥5 critical risks with named owners, delivered by Week 7 (Day 35). |
| **`1.2.1`**<br>Lead: `DT`<br>9h (3 SP)<br>`DT:3h, DD:3h, MT:3h` | **Ongoing Sprint Governance, CCB Change Control, Git SCM Audit & EVM Tracking (Level of Effort)**<br>Continuous team governance across Weeks 5–13 (1.0h/wk total across squad): sprint reviews, CCB change control, Git branch audit, and Earned Value (CPI/SPI) tracking. | **Deliverable:** Git Branch Tree Audit Log, CCB Log & EVM Report<br>**Pred:** LOE (Wks 5–13) | All 4 sprints tracked in GitHub Projects; CPI/SPI computed; clean Git commit/PR history audited for Milestone 3. |
| **`2.1.1`**<br>Lead: `DD`<br>12h (5 SP)<br>`DD:12h` | **Club Board Interviews, User Stories & GitHub Projects Backlog Setup**<br>Elicit workflows from club board members and students, author testable user stories mapped to Scope §4.1, and configure 2-week Scrum board in GitHub Projects. | **Deliverable:** Prioritized Product Backlog (GitHub Projects) & User Stories<br>**Pred:** `1.1.1` | All 6 MVP modules represented as user stories with acceptance criteria; board configured for 2-week Sprints. |
| **`2.2.1`**<br>Lead: `MT`<br>10h (5 SP)<br>`MT:10h` | **PostgreSQL Database Schema (7 Tables), ERD, RLS Policies & KVKK Privacy Design**<br>Design 7 PostgreSQL tables (`users`, `clubs`, `memberships`, `surveys` with JSONB questions, `survey_responses`, `events`, `event_registrations`), Supabase RLS policies, and KVKK deletion rules. | **Deliverable:** ERD Diagram, SQL Migration Scripts & KVKK Data Map<br>**Pred:** `2.1.1` | All 7 SQL tables normalized, RLS access rules verified, KVKK data minimization and deletion cascade documented. |
| **`2.2.2`**<br>Lead: `DD`<br>10h (5 SP)<br>`DD:10h` | **Responsive Desktop/Mobile Wireframes & React Component Specification**<br>Create responsive desktop and mobile wireframes for Student, Board Member, and Staff screens supporting <5 min survey creation (AC2) and <1 min event sign-up (AC3). | **Deliverable:** Wireframe Mockup Pack & Component Hierarchy<br>**Pred:** `2.1.1` | All 6 module views and KVKK consent modal reviewed by squad and checked for mobile/desktop responsiveness. |
| **`3.1.1`**<br>Lead: `MT`<br>12h (5 SP)<br>`MT:12h` | **GitHub Repo Setup, React/Node.js Scaffolding, Supabase Provisioning & Continuous Staging Deploy**<br>Initialize GitHub repo with branch protection, scaffold React frontend and Node.js API, provision Supabase EU free-tier DB, and configure early staging auto-deployment so every sprint merges to a live test URL. | **Deliverable:** GitHub Repo, Live Supabase Project & Continuous Staging URL<br>**Pred:** `1.1.1` | Frontend/API auto-deploys to staging URL connected to Supabase; protected `main`/`dev` branch rules active. |
| **`3.2.1`**<br>Lead: `MT`<br>12h (8 SP)<br>`MT:4h, DT:4h, DD:4h` | **User Authentication, 3-Role RBAC Middleware, KVKK Consent & Account Deletion**<br>Squad build (4h each over 4d): deploy 7 SQL tables, implement Supabase Auth signup/login, KVKK consent notice, 3-role RBAC middleware (`student`/`board`/`staff`), and account deletion. | **Deliverable:** Auth & RBAC Middleware, Login/Signup UI & KVKK Consent Flow<br>**Pred:** `2.2.1`, `2.2.2`, `3.1.1` | AC5 & AC7 met on staging: students blocked from board/staff endpoints; KVKK consent logged; deletion erases PII. |
| **`4.1.1`**<br>Lead: `DT`<br>9h (3 SP)<br>`DT:3h, DD:3h, MT:3h` | **Club Profile CRUD & Staff Board-Member Assignment Module**<br>Squad build (3h each over 3d; 3-SP reference anchor): club profile directory (name, description, activity areas) and staff admin controls to create clubs and assign/revoke board members. | **Deliverable:** Club Management API Endpoints & React Views<br>**Pred:** `3.2.1` | Staff create clubs and assign board members; students browse clubs; RBAC prevents unauthorized edits. |
| **`4.1.2`**<br>Lead: `DD`<br>9h (5 SP)<br>`DD:3h, DT:3h, MT:3h` | **Club Membership Application, Board Approval/Reject & Active Member Directory**<br>Squad build (3h each over 3d): enable students to apply to clubs, allow club boards to approve/reject applications, maintain member lists with join date/status, and deactivate members. | **Deliverable:** Membership Workflow API, Approval Queue UI & Member List<br>**Pred:** `4.1.1` | End-to-end apply → approve/reject → deactivate flow works; boards view only their own club members. |
| **`4.2.1`**<br>Lead: `MT`<br>11h (8 SP)<br>`MT:7h, DD:4h` | **Survey Builder (MCQ/Rating/Short-Text), Publishing & One-Time Response Engine**<br>Pair build (MT backend/DB 7h + DD UI 4h): dynamic survey creation (MCQ, rating, short-text stored as JSONB), anonymity toggle, publishing, DB single-response constraint, and response summaries. | **Deliverable:** Survey API Endpoints, Dynamic Form Builder & Response Summary<br>**Pred:** `4.1.2` | AC2 met: board publishes a survey in <5 min; duplicate student submissions blocked at both API and DB levels. |
| **`4.3.1`**<br>Lead: `DT`<br>10h (5 SP)<br>`DT:7h, DD:3h` | **Event Records, Student Registration/Cancellation & Board Attendance Marking**<br>Pair build (DT backend/API 7h + DD UI 3h): event creation (title, date, time, location, description), one-click student registration and cancellation, and board attendance checklist marking. | **Deliverable:** Events & Attendance API, Registration UI & Attendance Sheet<br>**Pred:** `4.1.2` | AC3 met: student registers in <1 min; cancellations update counts accurately; board saves attendance reliably. |
| **`4.4.1`**<br>Lead: `DD`<br>9h (5 SP)<br>`DD:3h, MT:3h, DT:3h` | **Participation, Membership & Survey Summary Reports with UTF-8 CSV Export**<br>Squad integration build (3h each over 3d): aggregate live event participation, active member rosters, and survey summaries for boards/staff, plus UTF-8 BOM CSV member list export. | **Deliverable:** Reporting SQL Queries, Summary Views & CSV Export Module<br>**Pred:** `4.1.2`, `4.2.1`, `4.3.1` | Boards and staff view accurate live aggregates across all modules; CSV opens cleanly in Excel with Turkish characters. |
| **`5.1.1`**<br>Lead: `MT`<br>12h (8 SP)<br>`MT:4h, DT:4h, DD:4h` | **Functional Acceptance Testing, RBAC Security Verification & Defect Fixes**<br>Full-squad QA pass on staging build (4h each over 4d): execute acceptance test matrix across all 6 modules, verify 3-role RBAC isolation (AC5), check KVKK compliance (AC7), and fix critical bugs (AC6). | **Deliverable:** Functional & RBAC Test Execution Matrix & Defect Log<br>**Pred:** `4.4.1` | 100% must-have user stories pass (AC1); zero critical/blocking defects open (AC6); RBAC passes all 3 roles. |
| **`5.2.1`**<br>Lead: `DD`<br>9h (5 SP)<br>`DD:3h, DT:3h, MT:3h` | **Live Pilot Usability Trials (≥3 Board Members, ≥5 Students) & Final Refinements**<br>Full-squad pilot execution on production URL (3h each over 3d): time ≥3 board members (survey <5 min) and ≥5 students (event reg <1 min), log satisfaction (≥80%), and apply UX fixes. | **Deliverable:** Pilot Usability Test Report (Timing Logs & Survey Results)<br>**Pred:** `6.1.1` | AC2, AC3, and AC4 verified on deployed production URL by end of Week 12; ≥80% pilot testers rate platform satisfactory. |
| **`6.1.1`**<br>Lead: `DT`<br>9h (3 SP)<br>`DT:3h, MT:3h, DD:3h` | **Production Release Cutover, Final Smoke Verification & Short End-User Guide**<br>Promote verified staging build (active since Wk 4) to production pilot URL, verify SSL/env secrets via smoke tests, and finalize concise End-User Guide (3h per member over 3d). | **Deliverable:** Live Production MVP URL & Short End-User Guide (PDF)<br>**Pred:** `5.1.1` | Production URL passes desktop/mobile smoke tests; User Guide delivered to pilot users prior to `5.2.1`. |
| **`6.2.1`**<br>Lead: `DD`<br>15h (5 SP)<br>`DD:5h, DT:5h, MT:5h` | **Final Project Documentation (IEEE Format) & Team Oral Defense (Milestone 3)**<br>Full-squad closure (5h each across Wk 13): consolidate M1, M2, Test Report, Git SCM Audit, and EVM Report into IEEE final documentation; rehearse and deliver live oral defense. | **Deliverable:** Final IEEE Documentation Package (PDF) & Defense Slides<br>**Pred:** `5.2.1` | AC8 satisfied: complete IEEE documentation, Git SCM audit, EVM report, and live defense completed in Week 13. |
