# 3. Project Charter

**Project:** ClubHub (`CLUBHUB-001`)  
**WBS Work Package:** `1.1.1` — Milestone 1

---

## 3.1 Project Title and Administrative Information

| Field | Value |
| --- | --- |
| **Project title** | ClubHub: Survey, Membership and Participation Management Platform for Student Clubs |
| **Project code** | `CLUBHUB-001` |
| **Version** | `1.0` |
| **Course** | SEN4100 Software Project Management |
| **Project sponsor** | Asst. Prof. M. Fatih Mintaş (Course Instructor) |
| **Project manager** | Danyal TUNÇ |
| **Approval date** | `14.10.2026` |

## 3.2 Business Case and Strategic Justification

Student clubs have no central tool for collecting feedback, handling membership applications, or tracking event registration and attendance. The work is done with scattered tools, so data is incomplete and gets lost when a club board changes. ClubHub brings these tasks into one platform and saves club boards manual work.

The project requires no cash investment, only the team's effort, and uses free-tier tools. Its value comes from saved time and better records for club boards rather than direct income.

## 3.3 Measurable Objectives and Success Criteria

| # | Objective (SMART) | KPI / Success Criterion |
| --- | --- | --- |
| **O1** | Deliver a working MVP with survey, membership and event participation modules by Week 13 | 100% of must-have user stories pass acceptance tests |
| **O2** | Make survey creation fast for club boards | A board member creates and publishes a survey in under 5 minutes (tested with at least 3 users before Week 13) |
| **O3** | Make event registration easy for students | A student registers for an event in under 1 minute (tested with at least 5 users before Week 13) |
| **O4** | Meet all course milestones | Milestones 1, 2 and 3 submitted on time |
| **O5** | Ensure usability | At least 80% of pilot testers rate the platform satisfactory |

## 3.4 High-Level Requirements and Boundaries

**Primary capabilities:**

- User authentication with roles (board member, student, staff)
- Membership: apply to a club, approve or reject, maintain member records
- Surveys: create, publish, collect responses, view results
- Events: student registration and attendance tracking
- Basic participation and membership reports

**System boundaries (not included):** event approval workflow, payments, native mobile apps, integration with university systems, and venue or room booking. These are detailed in the scope statement.

## 3.5 Project Manager and Authority Limits

**Project manager:** Danyal TUNÇ

**Squad roles:**

| Role | Member |
| --- | --- |
| Project Manager | Danyal TUNÇ |
| Business Analyst | Devran DUMAN |
| Developer | Muhammed Taha ŞEN |

All members also act as developers and testers.

**Authority of the project manager:**

- Select and adjust technical tools within the agreed stack (React, Node.js, Supabase)
- Assign tasks and set sprint priorities within the approved scope
- Approve effort variances of up to 10% (18 person-hours) without sponsor approval

Changes to scope, milestone dates or the budget baseline require review by the Change Control Board (CCB).

## 3.6 Key Stakeholders and Governance Committee

- **Sponsor:** Course Instructor
- **Steering group / CCB:** Course Instructor (sponsor), Project Manager, Developer, and a club board representative if available

Key stakeholders and their engagement are listed in Section 2 (`02-stakeholder-analysis.md`).

## 3.7 Summary Milestone Schedule

| Milestone | Target | Deliverables |
| --- | --- | --- |
| **Milestone 1** | Week 4 | Concept proposal, stakeholder analysis, charter, scope statement, feasibility review |
| **Milestone 2** | Week 7 | WBS and dictionary, CPM/PERT network, Gantt chart, effort estimation, risk register |
| **Architecture freeze (proposed)** | Week 8 | Database schema and system design agreed |
| **Prototype complete (proposed)** | Week 10 | Core modules working |
| **Pilot testing (proposed)** | Week 12 | Testing with club board members and students |
| **Milestone 3** | Week 13 | Final documentation, configuration management audit, EVM report, oral defense |

## 3.8 Estimated Budget and Financial Baseline

- **Cash budget:** No cash budget. Free tiers of Supabase and GitHub are used.
- **Effort budget:** 180 person-hours (3 members × 6 hours per week × 10 weeks), plus a 10% contingency reserve.

## 3.9 Known High-Level Risks

| Risk | Impact | Response |
| --- | --- | --- |
| Limited team time because of other courses | Schedule delay | Keep the MVP small, plan sprints realistically |
| Scope creep | Delay and quality loss | Baseline scope, use change control |
| Low participation from club boards in testing | Weak validation | Contact boards early, schedule sessions in advance |
| Free-tier limits or outage of Supabase | Prototype unavailable | Monitor usage, keep a database backup |
| Personal data and KVKK compliance | Legal exposure | Collect minimal data, show consent notice |
| Skill gaps in React, Node.js or Supabase | Slow development | Prototype early, share knowledge in the team |

## 3.10 Assumptions and Constraints

**Assumptions:**

- Each member can dedicate about 6 hours per week to the project.
- The Supabase free tier is enough for development and pilot testing.
- Club board members are available for requirement interviews and testing.
- Users can log in with simple accounts, without integration with university login systems.

**Constraints:**

- Fixed milestone deadlines (Weeks 4, 7 and 13)
- Team of 3 students and no cash budget
- Personal data must follow KVKK
- The backlog must be managed in Jira or GitHub Projects and must match the chosen lifecycle

## 3.11 Lifecycle Model

The project follows **Scrum with 2-week sprints**.

- **Requirements volatility:** Requirements will be refined with club board feedback, so an adaptive process suits them better than a frozen specification.
- **Architectural risk:** The architecture is low-risk because it uses a common web stack (React, Node.js) and a managed database service (Supabase), so no heavy upfront design is needed.
- **Delivery cadence:** The fixed 2-week cadence matches the course milestones and gives working increments for regular review.
