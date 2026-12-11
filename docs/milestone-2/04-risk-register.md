# Milestone 2 — Initial Risk Management Plan & Risk Register

**Project:** ClubHub (`CLUBHUB-001`)  
**WBS Work Package:** `1.1.2` — Planning Baseline (Milestone 2)  
**Lead Author:** Danyal TUNÇ (`DT`)

---

## 5.1 Risk Taxonomy, Scoring Rubric & Response Strategy Scope

Every entry in this register is an uncertain future event (a **Risk**); any event that occurs during execution is reclassified as an active **Issue**. Expanding the six high-level risks in Charter §3.9, the squad identified **10 single-cause project risks** across all four Software Risk Taxonomy categories (**Technical**, **Project Management**, **Organizational**, and **External**).

Because ClubHub operates on a **0 TRY cash budget** using free-tier cloud services with no paid vendor SLAs or insurance contracts, genuine contractual Transfer is not applicable; all 10 risks are governed through **Mitigation**, **Avoidance**, and **Acceptance**.

### Table 5.1: Discrete Probability, Impact & Risk Exposure Scoring Rubric

| Scoring Dimension | Discrete Scale & Zone Thresholds |
| --- | --- |
| **Probability (`P`)** | `0.1` Very Low • `0.3` Low • `0.5` Medium • `0.7` High • `0.9` Very High |
| **Impact (`I`)** | `1` Negligible (<1d) • `2` Minor (1–2d) • `3` Moderate (3–5d) • `4` Major (1+ wk / KPI) • `5` Critical (AC / legal failure) |
| **Risk Exposure (`RE = P × I`)** | **Red Zone (`RE ≥ 2.0`):** Critical threats requiring immediate mitigation or avoidance.<br>**Yellow Zone (`1.0 ≤ RE < 2.0`):** Moderate risks actively monitored via trigger conditions.<br>**Green Zone (`RE < 1.0`):** Low-exposure risks handled via avoidance or acceptance with contingency buffer. |

---

## 5.2 Qualitative 5×5 Probability-Impact (P-I) Matrix

| Probability (`P`) \ Impact (`I`) | 1 — Negligible | 2 — Minor | 3 — Moderate | 4 — Major | 5 — Critical |
| --- | --- | --- | --- | --- | --- |
| **0.9 — Very High** | 0.9 | 1.8 | 2.7 | 3.6 | 4.5 |
| **0.7 — High** | 0.7 | 1.4 | 2.1 | **R-01 (2.8)** [Red] | 3.5 |
| **0.5 — Medium** | 0.5 | 1.0 | **R-05 (1.5)**, **R-07 (1.5)** [Yellow] | **R-03 (2.0)**, **R-04 (2.0)** [Red] | **R-02 (2.5)** [Red] |
| **0.3 — Low** | 0.3 | 0.6 | **R-09 (0.9)**, **R-10 (0.9)** [Green] | **R-08 (1.2)** [Yellow] | **R-06 (1.5)** [Yellow] |
| **0.1 — Very Low** | 0.1 | 0.2 | 0.3 | 0.4 | 0.5 |

**Summary:** 4 Red (`R-01`, `R-02`, `R-03`, `R-04`) • 4 Yellow (`R-05`, `R-06`, `R-07`, `R-08`) • 2 Green (`R-09`, `R-10`)

---

## 5.3 Formal ClubHub Risk Register (10 Identified Risks)

| ID & Category | Risk Statement (Cause → Impact) & WBS | Score / Zone | Strategy & Owner | Trigger, Proactive Action & Fallback Plan |
| --- | --- | --- | --- | --- |
| **`R-01`**<br>Project Management | If midterm or final exam workloads in other courses reduce team availability below 6h/week, then Critical Path MVP tasks slip past Week 10.<br>**WBS:** `4.2.1`, `4.3.1`, `4.4.1`, `5.1.1` | `P=0.7 • I=4`<br>**`RE=2.8` (Red)** | **Mitigation**<br>Owner: Danyal TUNÇ (`DT`) | **Trigger:** Sprint burndown falls >15% behind planned velocity at mid-sprint review.<br>**Action:** Keep planned sprint loads at ~5.3h/week per member (below 6.0h/wk cap), hold twice-weekly 15-min standups, and maintain the 18h (10%) contingency reserve.<br>**Fallback:** Use built-in 0.7h/wk headroom in non-exam weeks, or draw from the 18h reserve with PM approval as a temporary short-term overrun above 6h/wk (Charter §3.5). |
| **`R-02`**<br>Project Management | Because the fixed 180h Charter time-box is 7.2× smaller than Basic COCOMO's traditional estimate (~1,297h), underestimated implementation complexity could prevent completing all 6 modules on schedule.<br>**WBS:** `3.2.1`, `4.2.1`, `4.3.1`, `4.4.1` | `P=0.5 • I=5`<br>**`RE=2.5` (Red)** | **Avoidance**<br>Owner: Danyal TUNÇ (`DT`) | **Trigger:** Actual effort on Sprint 2 (Auth/Club/Membership) exceeds planned hours by >20%.<br>**Action:** Enforce Agile time-box discipline: rely on Supabase BaaS and prebuilt React components, trim features strictly to must-have MVP user stories, and avoid bespoke infrastructure.<br>**Fallback:** Submit a formal Change Request to the CCB (Sponsor + PM) to simplify secondary report layouts while preserving `AC1`–`AC8`. |
| **`R-03`**<br>Project Management | If club board members request out-of-scope features (e.g., event approval workflow or email/SMS alerts) informally, then Scope Creep will erode quality and delay Milestone 3.<br>**WBS:** `4.1.2`, `4.2.1`, `4.3.1` | `P=0.5 • I=4`<br>**`RE=2.0` (Red)** | **Avoidance**<br>Owner: Danyal TUNÇ (`DT`) | **Trigger:** Any feature request not mapped to Scope §4.1 or listed under §4.5 Exclusions.<br>**Action:** Require formal Change Control Board (CCB) approval for any scope modification and forbid undocumented developer additions ('gold plating').<br>**Fallback:** Log non-MVP requests into a post-course v2.0 backlog without modifying active Sprint backlogs. |
| **`R-04`**<br>External | If ClubHub stores unnecessary personal data or omits KVKK disclosure, consent, and deletion mechanisms, then the platform fails legal compliance (`AC7`) and university IT review.<br>**WBS:** `2.2.1`, `3.2.1`, `5.1.1` | `P=0.5 • I=4`<br>**`RE=2.0` (Red)** | **Mitigation**<br>Owner: Devran DUMAN (`DD`) | **Trigger:** Any table storing PII beyond name/email or missing explicit consent flag in schema review.<br>**Action:** Enforce data minimization in the 7-table schema (`2.2.1`), require consent notice at registration, select Supabase EU region, and implement self-service account deletion.<br>**Fallback:** Conduct pilot validation exclusively with anonymized test accounts until compliance checks pass. |
| **`R-05`**<br>Organizational | If club board members or students are unavailable during Week 12 pilot testing (Days 57–60), then `AC2` (<5 min survey), `AC3` (<1 min event), and `AC4` (≥80% satisfaction) cannot be validated.<br>**WBS:** `2.1.1`, `5.2.1` | `P=0.5 • I=3`<br>**`RE=1.5` (Yellow)** | **Mitigation**<br>Owner: Devran DUMAN (`DD`) | **Trigger:** Fewer than 3 club board confirmations received by end of Week 10.<br>**Action:** Recruit ≥5 club board officers and ≥8 student testers (including SEN4100 classmates) two weeks ahead and send short async test scripts with the User Guide.<br>**Fallback:** Run guided 15-minute live usability sessions with backup student cohorts during Week 12. |
| **`R-06`**<br>Technical | If Node.js role middleware or Supabase RLS policies contain an authorization flaw, then students could access board-member or staff endpoints, failing `AC5`.<br>**WBS:** `3.2.1`, `5.1.1` | `P=0.3 • I=5`<br>**`RE=1.5` (Yellow)** | **Mitigation**<br>Owner: Muhammed Taha ŞEN (`MT`) | **Trigger:** Any role-matrix test returning HTTP 200 for an unauthorized role.<br>**Action:** Enforce server-side RBAC middleware on every API route paired with PostgreSQL Row-Level Security (RLS), and run exhaustive 3-role negative tests in `5.1.1`.<br>**Fallback:** Block production release cutover (`6.1.1`) until every failed RBAC test case passes. |
| **`R-07`**<br>Technical | If team members face learning-curve delays in React, Node.js, or Supabase RLS, then Sprint 2 engineering tasks overrun estimates.<br>**WBS:** `3.1.1`, `3.2.1`, `4.2.1` | `P=0.5 • I=3`<br>**`RE=1.5` (Yellow)** | **Mitigation**<br>Owner: Muhammed Taha ŞEN (`MT`) | **Trigger:** Any developer remains blocked on a technical integration issue for >24 hours.<br>**Action:** Validate a minimal vertical slice on the early staging deploy in `3.1.1` (Week 4); use Lead Developer pair-programming and PR walkthroughs.<br>**Fallback:** Replace complex custom Express endpoints with direct Supabase JS client queries where RLS handles access control. |
| **`R-08`**<br>External | If Supabase free-tier database pauses after inactivity or hits free-tier storage/bandwidth caps during Week 12–13 pilot or defense, then the deployed app becomes unavailable.<br>**WBS:** `3.1.1`, `6.1.1`, `5.2.1` | `P=0.3 • I=4`<br>**`RE=1.2` (Yellow)** | **Mitigation**<br>Owner: Muhammed Taha ŞEN (`MT`) | **Trigger:** Free-tier dashboard usage exceeds 70% or project approaches 7-day inactivity pause.<br>**Action:** Monitor Supabase usage weekly, maintain active staging requests from Week 4 onward to prevent auto-pause (noting free tier provides no SLA), and store SQL schema + seed dumps in GitHub.<br>**Fallback:** Launch a local Docker PostgreSQL + local Node/React demo build within 10 minutes for the Week 13 defense. |
| **`R-09`**<br>Technical | If custom password cryptography, session token signing, or manual HTTPS server maintenance are built from scratch by students, then credential security and maintenance defects escalate.<br>**WBS:** `3.1.1`, `3.2.1`, `6.1.1` | `P=0.3 • I=3`<br>**`RE=0.9` (Green)** | **Avoidance**<br>Owner: Muhammed Taha ŞEN (`MT`) | **Trigger:** Any design proposal to hand-roll password hashing, JWT key rotation, or manual VPS SSL/TLS configuration.<br>**Action:** Eliminate custom crypto and server-admin scope entirely by adopting Supabase Auth and managed free-tier HTTPS web hosting (Vercel/Render) from Week 4.<br>**Fallback:** Re-deploy to an alternate managed free-tier host via environment variables without modifying application code. |
| **`R-10`**<br>Organizational | If a squad member experiences short-term illness or personal emergency (2–4 days), then their assigned work package briefly stalls.<br>**WBS:** All Critical Path WPs | `P=0.3 • I=3`<br>**`RE=0.9` (Green)** | **Acceptance**<br>Owner: Danyal TUNÇ (`DT`) | **Trigger:** Any team member reports >2 consecutive unavailable days.<br>**Action:** Accept residual low probability; maintain shared GitHub code/doc visibility across all 3 members for cross-coverage and hold the 18h (10%) effort contingency reserve.<br>**Fallback:** Redistribute tasks among the remaining two members using built-in weekly headroom or PM-approved temporary reserve overrun. |
