# GitHub Projects & Team Workflow Guide

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.1.1` — Club Board Interviews, User Stories & GitHub Projects Backlog Setup |
| **Author / Lead** | Devran DUMAN (`DD`) — Business Analyst |
| **Board Access** | Shared with all 3 squad members (`DT`, `DD`, `MT`) and Course Instructor (`S1`) |

---

## 1. Board Columns (6-Stage Workflow)

All 17 WBS Work Package issues move strictly left-to-right across the following 6 columns on the ClubHub GitHub Projects board:

```text
Product Backlog  →  Sprint Ready  →  In Progress  →  PR / Code Review  →  QA Verified  →  Done
```

| Column | Meaning & Entry Rule |
| --- | --- |
| **Product Backlog** | All approved WBS Work Packages (`1.1.1`–`6.2.1`) prioritized for the project. |
| **Sprint Ready** | Work Packages assigned to the active 2-week Sprint with clear acceptance criteria and predecessors met. |
| **In Progress** | Actively being worked on in a WBS-prefixed feature/docs branch. |
| **PR / Code Review** | Pull Request opened against `dev` and waiting for at least 1 peer review approval. |
| **QA Verified** | Merged to `dev`, auto-deployed to staging (from Week 4), and verified against its Definition of Done. |
| **Done** | All acceptance criteria satisfied, documentation updated, and issue closed. |

---

## 2. Sprint Iterations (4 Non-Overlapping 2-Week Sprints)

GitHub Projects uses an `Iteration` field configured for the four strictly non-overlapping 2-week Sprints (plus Initiation and Closure tags):

- **Initiation (Weeks 1–4):** `1.1.1`, `2.1.1`, `3.1.1`
- **Sprint 1 (Weeks 5–6):** `1.1.2`, `2.2.1`, `2.2.2`
- **Sprint 2 (Weeks 7–8):** `3.2.1`, `4.1.1`, `4.1.2`
- **Sprint 3 (Weeks 9–10):** `4.2.1`, `4.3.1`, `4.4.1`
- **Sprint 4 (Weeks 11–12):** `5.1.1`, `6.1.1`, `5.2.1`
- **Closure (Week 13):** `6.2.1`
- **Cross-Sprint LOE (Weeks 5–13):** `1.2.1`

---

## 3. Custom Issue Fields

Every issue on the board must populate these 6 tracked fields so Milestone 3 SCM Audit and EVM reports stay accurate:

| Field Name | Type | Allowed Values / Format |
| --- | --- | --- |
| `WBS_ID` | Text | Exact WBS code (`1.1.1`–`6.2.1`) |
| `Story_Points` | Number | Modified Fibonacci (`3`, `5`, `8`) |
| `Est_Hours` | Number | `9`–`15` hours (strict 8/80 rule) |
| `Lead_Owner` | Single Select | `DT`, `DD`, `MT` |
| `Critical_Path` | Single Select | `Yes`, `No`, `LOE` |
| `Risk_IDs` | Text / Labels | Linked risk codes (`R-01`–`R-10`) |

---

## 4. Branching, Commit & Pull Request Rules

1. **Protected Branches:** Direct pushes to `main` are forbidden. All work integrates into `dev` first via Pull Request; `dev` promotes to `main` at release milestones.
2. **Branch Naming:** Always branch from the latest `dev` using the WBS prefix:
   - Documentation: `docs/<wbs>-<short-slug>` (e.g., `docs/2.1.1-backlog-stories`)
   - Features: `feat/<wbs>-<short-slug>` (e.g., `feat/3.2.1-auth-rbac`, `feat/4.1.1-club-profiles`)
   - Testing / QA: `test/<wbs>-<short-slug>` (e.g., `test/5.1.1-qa-security`)
   - Fixes / Release: `fix/<wbs>-<short-slug>`, `chore/<wbs>-<short-slug>`
3. **Commit Messages:** Keep each commit atomic, clear, and aligned with the team's 56-step commit plan.
4. **Pull Request Reviews:** Every PR targeting `dev` requires at least **1 peer approval** from another squad member before merge.
5. **Scope Guard (`R-03`):** Any request outside Scope §4.1 (or listed in §4.5 Exclusions) must **not** be added to an active Sprint; log it in the v2.0 Wishlist and require CCB approval for any scope change.

---

## 5. Weekly Cadence & Time-Box Discipline

- **Standups:** Twice-weekly 15-minute syncs (progress, blockers, board updates).
- **Effort Cap:** Planned load stays ≤ 6.0 hours/week per member (~5.33h/week average in Weeks 5–13).
- **Sprint Review:** At the end of each 2-week sprint, verify all Definition of Done items, update `1.2.1` governance/EVM notes, and close completed cards.
