# Milestone 2 — Project Scheduling: PDM, PERT, CPM & Baseline Gantt Chart

**Project:** ClubHub (`CLUBHUB-001`)  
**WBS Work Package:** `1.1.2` — Planning Baseline (Milestone 2)  
**Lead Author:** Danyal TUNÇ (`DT`)

---

## 4.1 Activity Sequencing (PDM), PERT Durations & CPM Calculation Table

Sixteen discrete Work Packages are sequenced with Finish-to-Start (FS) dependencies using three-point PERT expected durations in working days (5 working days = 1 week; 13 weeks = 65 working days):

- `t_e = (O + 4M + P) / 6`
- `σ = (P − O) / 6`

Key scheduling constraints verified:
1. `1.1.2` (M2) carries a hard **FNLT Day 35 (Week 7)** gate (`LF = 35`, `LS = 26`, `Slack = 6d`).
2. `4.4.1` Summary Reports depends on all three data-producing modules (`4.1.2`, `4.2.1`, `4.3.1`) and finishes on exact **Day 50 (Week 10)**.
3. Early staging CI/CD launches in `3.1.1` (Week 4) and `6.1.1` Production Cutover & User Guide (Days 54–57) precedes `5.2.1` Pilot Testing (Days 57–60, exact end of Week 12).
4. Collaborative tasks marked `[2d]` / `[3d]` use 2–3 developers (per §2.3 splits) so planned load stays ≤6.0h/week per member (`≤1.2h/day`).
5. `1.2.1` is **Level of Effort (LOE)** across Weeks 5–13 (Days 20–65).

| ID | Activity (WBS Work Package) | Preds (FS) | O | M | P | t_e | σ | ES | EF | LS | LF | Slack | Critical |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **`1.1.1`** | Initiation, Charter & Scope (M1) | — | 7 | 10 | 13 | **10** | 1.00 | 0 | 10 | 0 | 10 | 0 | **YES** |
| **`1.1.2`** | WBS, Estimation, Schedule & Risk (M2) | `2.1.1` * | 6 | 8 | 16 | **9** | 1.67 | 20 | 29 | 26 | 35 | 6 | No |
| **`1.2.1`** | Sprint Governance, SCM Audit & EVM (LOE) | — | *LOE* | — | — | *Days 20–65* | — | — | — | — | — | — | **LOE** |
| **`2.1.1`** | Board Interviews & Product Backlog | `1.1.1` | 6 | 10 | 14 | **10** | 1.33 | 10 | 20 | 10 | 20 | 0 | **YES** |
| **`2.2.1`** | DB Schema (7 Tables), ERD & KVKK | `2.1.1` | 6 | 9 | 18 | **10** | 2.00 | 20 | 30 | 20 | 30 | 0 | **YES** |
| **`2.2.2`** | Responsive UI/UX Wireframes | `2.1.1` | 6 | 9 | 12 | **9** | 1.00 | 20 | 29 | 21 | 30 | 1 | No |
| **`3.1.1`** | Repo, Supabase & Early Staging Deploy | `1.1.1` | 6 | 10 | 14 | **10** | 1.33 | 10 | 20 | 20 | 30 | 10 | No |
| **`3.2.1`** | Auth, 3-Role RBAC & KVKK Consent `[3d]` | `2.2.1`, `2.2.2`, `3.1.1` | 2 | 4 | 6 | **4** | 0.67 | 30 | 34 | 30 | 34 | 0 | **YES** |
| **`4.1.1`** | Club Profiles & Board Assignment `[3d]` | `3.2.1` | 2 | 3 | 4 | **3** | 0.33 | 34 | 37 | 34 | 37 | 0 | **YES** |
| **`4.1.2`** | Membership Apps, Approvals & List `[3d]` | `4.1.1` | 2 | 3 | 4 | **3** | 0.33 | 37 | 40 | 37 | 40 | 0 | **YES** |
| **`4.2.1`** | Survey Builder, Publish & Responses `[2d]` | `4.1.2` | 5 | 7 | 9 | **7** | 0.67 | 40 | 47 | 40 | 47 | 0 | **YES** |
| **`4.3.1`** | Event Creation, Reg. & Attendance `[2d]` | `4.1.2` | 5 | 7 | 9 | **7** | 0.67 | 40 | 47 | 40 | 47 | 0 | **YES** |
| **`4.4.1`** | Summary Reports & CSV Export `[3d]` | `4.1.2`, `4.2.1`, `4.3.1` | 2 | 3 | 4 | **3** | 0.33 | 47 | 50 | 47 | 50 | 0 | **YES** |
| **`5.1.1`** | Functional, RBAC & Integration Tests `[3d]` | `4.4.1` | 2 | 4 | 6 | **4** | 0.67 | 50 | 54 | 50 | 54 | 0 | **YES** |
| **`6.1.1`** | Prod Release Cutover & User Guide `[3d]` | `5.1.1` | 2 | 3 | 4 | **3** | 0.33 | 54 | 57 | 54 | 57 | 0 | **YES** |
| **`5.2.1`** | Live Pilot Usability Testing & Fixes `[3d]` | `6.1.1` | 2 | 3 | 4 | **3** | 0.33 | 57 | 60 | 57 | 60 | 0 | **YES** |
| **`6.2.1`** | IEEE Final Docs & Oral Defense (M3) `[3d]` | `5.2.1` | 3 | 5 | 7 | **5** | 0.67 | 60 | 65 | 60 | 65 | 0 | **YES** |

*\* Activity `1.1.2` (M2) is constrained by the Week 7 deadline (FNLT Day 35) → `LF = 35`, `LS = 26`, `Slack = 6d`.*

### Critical Path Result

- **Critical Path (Slack = 0):**  
  `1.1.1 → 2.1.1 → 2.2.1 → 3.2.1 → 4.1.1 → 4.1.2 → [4.2.1 ∥ 4.3.1] → 4.4.1 → 5.1.1 → 6.1.1 → 5.2.1 → 6.2.1`
- **Critical Nodes:** 13 nodes total (two equal-length 7-day parallel branches in Sprint 3: `4.2.1` and `4.3.1`)
- **Minimum Project Duration:** **65 working days (13.0 weeks)** — matching Milestone 3 in Charter §3.7
- **Combined PERT Standard Deviation:** `σ_CP = √(Σ σ_i²) = 3.02 working days`

---

## 4.2 Activity-on-Node (AON) Network Diagram

```mermaid
flowchart TD
    WP111["1.1.1 Initiation & Charter (M1)<br/>10d | ES:0 EF:10 | S=0 [CP]"]
    WP211["2.1.1 Interviews & Backlog<br/>10d | ES:10 EF:20 | S=0 [CP]"]
    WP311["3.1.1 Repo, Supabase & Staging<br/>10d | ES:10 EF:20 | S=10"]
    WP112["1.1.2 M2 Planning Baseline<br/>9d | ES:20 EF:29 | S=6 (FNLT D35)"]
    WP221["2.2.1 7-Table DB, ERD & KVKK<br/>10d | ES:20 EF:30 | S=0 [CP]"]
    WP222["2.2.2 Responsive Wireframes<br/>9d | ES:20 EF:29 | S=1"]
    WP321["3.2.1 Auth, 3-Role RBAC & KVKK<br/>4d | ES:30 EF:34 | S=0 [CP]"]
    WP411["4.1.1 Club Profiles & Board Assign<br/>3d | ES:34 EF:37 | S=0 [CP]"]
    WP412["4.1.2 Membership Apps & Roster<br/>3d | ES:37 EF:40 | S=0 [CP]"]
    WP421["4.2.1 Survey Builder & Responses<br/>7d | ES:40 EF:47 | S=0 [CP]"]
    WP431["4.3.1 Events, Reg. & Attendance<br/>7d | ES:40 EF:47 | S=0 [CP]"]
    WP441["4.4.1 Summary Reports & CSV<br/>3d | ES:47 EF:50 | S=0 [CP]"]
    WP511["5.1.1 Functional & RBAC Tests<br/>4d | ES:50 EF:54 | S=0 [CP]"]
    WP611["6.1.1 Prod Cutover & User Guide<br/>3d | ES:54 EF:57 | S=0 [CP]"]
    WP521["5.2.1 Live Pilot Usability & Fixes<br/>3d | ES:57 EF:60 | S=0 [CP]"]
    WP621["6.2.1 IEEE Docs & Defense (M3)<br/>5d | ES:60 EF:65 | S=0 [CP]"]

    WP111 --> WP211
    WP111 --> WP311
    WP211 --> WP112
    WP211 --> WP221
    WP211 --> WP222
    WP221 --> WP321
    WP222 --> WP321
    WP311 --> WP321
    WP321 --> WP411
    WP411 --> WP412
    WP412 --> WP421
    WP412 --> WP431
    WP412 --> WP441
    WP421 --> WP441
    WP431 --> WP441
    WP441 --> WP511
    WP511 --> WP611
    WP611 --> WP521
    WP521 --> WP621
```

---

## 4.3 Baseline Gantt Schedule & 6 Project Milestone Gates

| Milestone Gate | Target Day / Week | Required Deliverables |
| --- | --- | --- |
| **M1 + Staging** | Day 20 / Week 4 | Milestone 1 Report, GitHub Projects Backlog, First Live Staging URL |
| **M2 Gate (FNLT)** | Day 35 / Week 7 | Milestone 2 Baseline (WBS, Effort, PERT/CPM, Gantt, Risk Register) |
| **Architecture Freeze** | Day 40 / Week 8 | Auth/RBAC/KVKK (`3.2.1`), Club Management (`4.1.1`), Membership (`4.1.2`) working on staging |
| **All 6 Modules Complete** | Day 50 / Week 10 | Survey Engine (`4.2.1`), Events/Attendance (`4.3.1`), Reports & UTF-8 BOM CSV (`4.4.1`) |
| **Pilot Testing Done** | Day 60 / Week 12 | QA & RBAC passed (`5.1.1`), Production URL + User Guide (`6.1.1`), Live Pilot verified (`5.2.1`) |
| **M3 & Oral Defense** | Day 65 / Week 13 | Final IEEE Documentation, Git SCM Audit, EVM Report, Live Team Oral Defense (`6.2.1`) |
