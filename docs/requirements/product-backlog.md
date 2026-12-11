# Prioritized Product Backlog (17 WBS Work Packages)

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.1.1` — Club Board Interviews, User Stories & GitHub Projects Backlog Setup |
| **Author / Lead** | Devran DUMAN (`DD`) — Business Analyst |
| **Total Scope** | 17 Work Packages • 88 Story Points • 180 Person-Hours (+18h Reserve) |
| **Lifecycle Model** | Scrum — 4 Strictly Non-Overlapping 2-Week Sprints (Weeks 5–12) |

---

## 1. Sprint & Phase Summary

| Period / Sprint | Window | Included WBS IDs | Story Points | Effort | Target Milestone Gate |
| --- | --- | --- | ---: | ---: | --- |
| **Initiation** | Weeks 1–4 (D0–D20) | `1.1.1`, `2.1.1`, `3.1.1` | 15 SP | 36h | M1 + First Staging URL (D20) |
| **Sprint 1** | Weeks 5–6 (D20–D30) | `1.1.2`, `2.2.1`, `2.2.2` | 15 SP | 30h | M2 Draft (FNLT D35) + 7-Table DB + Wireframes |
| **Sprint 2** | Weeks 7–8 (D30–D40) | `3.2.1`, `4.1.1`, `4.1.2` | 16 SP | 30h | Architecture Freeze (D40) |
| **Sprint 3** | Weeks 9–10 (D40–D50) | `4.2.1`, `4.3.1`, `4.4.1` | 18 SP | 30h | All 6 MVP Modules Complete (D50) |
| **Sprint 4** | Weeks 11–12 (D50–D60) | `5.1.1`, `6.1.1`, `5.2.1` | 16 SP | 30h | Live Pilot Testing Complete (D60) |
| **Closure** | Week 13 (D60–D65) | `6.2.1` | 5 SP | 15h | M3 Final Docs & Oral Defense (D65) |
| **Cross-Sprint LOE** | Weeks 5–13 (D20–D65) | `1.2.1` | 3 SP | 9h | Ongoing Governance, CCB, SCM & EVM |
| **TOTAL** | **13 Weeks (65 Days)** | **17 Work Packages** | **88 SP** | **180h** | **Avg. Velocity (Sprints 1–4): 16.2 SP** |

---

## 2. Full Prioritized Backlog (1-to-1 WBS Mapping)

Every item below corresponds to one tracked issue in GitHub Projects using the same `WBS_ID` to preserve end-to-end traceability for Milestone 3 SCM Audit and EVM reporting.

| Priority | WBS ID | Work Package Title | Sprint / Phase | Lead | Split (h) | Est. Hours | SP | Critical Path | Linked Stories / Criteria | Linked Risks |
| --- | --- | --- | --- | --- | --- | ---: | ---: | --- | --- | --- |
| P0 | `1.1.1` | Project Initiation, Stakeholder Analysis, Charter & Scope Baseline (M1) | Initiation (W1–4) | DT | DT:12 | 12h | 5 | Yes | `AC8`, Scope §4.1–4.5 | `R-03` |
| P0 | `2.1.1` | Club Board Interviews, User Stories & GitHub Projects Backlog Setup | Initiation (W1–4) | DD | DD:12 | 12h | 5 | Yes | `US-101`–`US-602` | `R-05` |
| P0 | `3.1.1` | GitHub Repo Setup, React/Node.js Scaffolding, Supabase & Early Staging Deploy | Initiation (W1–4) | MT | MT:12 | 12h | 5 | No | Staging URL, CI/CD | `R-07`, `R-08`, `R-09` |
| P0 | `1.1.2` | Planning Baseline: WBS, Effort Estimation, PERT/CPM, Gantt & Risk Register (M2) | Sprint 1 (W5–6) | DT | DT:10 | 10h | 5 | No | `AC8` (FNLT D35) | `R-01`, `R-02` |
| P0 | `2.2.1` | PostgreSQL Database Schema (7 Tables), ERD, RLS Policies & KVKK Privacy Design | Sprint 1 (W5–6) | MT | MT:10 | 10h | 5 | Yes | `AC5`, `AC7` | `R-04`, `R-06` |
| P0 | `2.2.2` | Responsive Desktop/Mobile Wireframes & React Component Specification | Sprint 1 (W5–6) | DD | DD:10 | 10h | 5 | No | `AC2`, `AC3`, `AC4` | `R-04` |
| P0 | `3.2.1` | User Authentication, 3-Role RBAC Middleware, KVKK Consent & Account Deletion | Sprint 2 (W7–8) | MT | MT:4, DT:4, DD:4 | 12h | 8 | Yes | `US-101`–`US-104`, `AC5`, `AC7` | `R-02`, `R-04`, `R-06`, `R-07`, `R-09` |
| P0 | `4.1.1` | Club Profile CRUD & Staff Board-Member Assignment Module | Sprint 2 (W7–8) | DT | DT:3, DD:3, MT:3 | 9h | 3 | Yes | `US-201`–`US-203`, `AC5` | `R-06` |
| P0 | `4.1.2` | Club Membership Application, Board Approval/Reject & Active Member Directory | Sprint 2 (W7–8) | DD | DD:3, DT:3, MT:3 | 9h | 5 | Yes | `US-301`–`US-303`, `AC5` | `R-03`, `R-06` |
| P1 | `4.2.1` | Survey Builder (MCQ/Rating/Short-Text), Publishing & One-Time Response Engine | Sprint 3 (W9–10) | MT | MT:7, DD:4 | 11h | 8 | Yes | `US-401`–`US-403`, `AC2`, `AC7` | `R-01`, `R-02`, `R-03`, `R-07` |
| P1 | `4.3.1` | Event Records, Student Registration/Cancellation & Board Attendance Marking | Sprint 3 (W9–10) | DT | DT:7, DD:3 | 10h | 5 | Yes | `US-501`–`US-503`, `AC3` | `R-01`, `R-02`, `R-03` |
| P1 | `4.4.1` | Participation, Membership & Survey Summary Reports with UTF-8 BOM CSV Export | Sprint 3 (W9–10) | DD | DD:3, MT:3, DT:3 | 9h | 5 | Yes | `US-601`, `US-602`, `AC1` | `R-01`, `R-02` |
| P1 | `5.1.1` | Functional Acceptance Testing, RBAC Security Verification & Defect Fixes | Sprint 4 (W11–12) | MT | MT:4, DT:4, DD:4 | 12h | 8 | Yes | `AC1`, `AC5`, `AC6`, `AC7` | `R-01`, `R-04`, `R-06` |
| P1 | `6.1.1` | Production Release Cutover, Final Smoke Verification & Short End-User Guide | Sprint 4 (W11–12) | DT | DT:3, MT:3, DD:3 | 9h | 3 | Yes | Prod URL + Guide | `R-08`, `R-09` |
| P1 | `5.2.1` | Live Pilot Usability Trials (≥3 Board Members, ≥5 Students) & Final Refinements | Sprint 4 (W11–12) | DD | DD:3, DT:3, MT:3 | 9h | 5 | Yes | `AC2`, `AC3`, `AC4` | `R-05`, `R-08` |
| P1 | `6.2.1` | Final Project Documentation (IEEE Format) & Team Oral Defense (M3) | Closure (W13) | DD | DD:5, DT:5, MT:5 | 15h | 5 | Yes | `AC8` | `R-10` |
| LOE | `1.2.1` | Ongoing Sprint Governance, CCB Change Control, Git SCM Audit & EVM Tracking | Cross-Sprint (W5–13) | DT | DT:3, DD:3, MT:3 | 9h | 3 | LOE | SCM Audit, EVM, CCB | `R-01`, `R-03`, `R-10` |

---

## 3. Team Workload Balance Check

- **Danyal TUNÇ (`DT`):** 60 hours total (6 Lead Packages)
- **Devran DUMAN (`DD`):** 60 hours total (6 Lead Packages)
- **Muhammed Taha ŞEN (`MT`):** 60 hours total (5 Lead Packages)
- **Weekly Cap:** ≤ 6.0 hours/week per member (Weeks 5–13 average ~5.33h/week); 18-hour (10%) contingency reserve requires PM approval (Charter §3.5).
