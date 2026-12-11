# 4. Scope Statement

This Scope Statement defines what the ClubHub project will and will not deliver. It is the single source of truth between the sponsor, the stakeholders and the project team, and it is consistent with the Project Charter (Section 3).

---

## 4.1 Product Scope Description

ClubHub is a web platform that helps student clubs manage surveys, membership and event participation in one place. The product includes the following 6 modules:

| Module | Capabilities |
| --- | --- |
| **1. User management and access** | Registration and login with email and password; three roles (board member, student, staff); role-based access to features |
| **2. Club management** | Club profile (name, description, activity areas); staff create club records and assign board members |
| **3. Membership** | Students apply to a club; board members approve or reject applications; member list with join date and status; board members can deactivate a member |
| **4. Surveys** | Board members create surveys (multiple-choice, rating and short-text questions), publish them, and view a summary of the results; each student answers a survey once |
| **5. Events and participation** | Board members add event records (title, date, time, location, description); students register for and cancel registration; board members mark attendance |
| **6. Reports** | Participation per event, membership list and survey result summaries, viewable by board members and staff; membership list can be exported as CSV |

**Non-functional characteristics:**

- Works in current desktop and mobile web browsers (responsive web interface; no native app).
- Built with a React frontend, a Node.js API and a Supabase (PostgreSQL) database.
- Personal data is limited to what is needed, and a consent notice is shown to users (KVKK).
- Access to board-member and staff features is restricted by role.

## 4.2 Project Scope

The work required to deliver the product and meet the course requirements:

- **Project management:** Charter, stakeholder analysis, scope statement, feasibility review, WBS and dictionary, schedule, effort estimation, risk register, progress tracking and final reporting.
- **Requirements:** Gathering needs from club board members and students and maintaining the product backlog in Jira or GitHub Projects.
- **Design:** Database schema and user interface design.
- **Development:** Implementation of the modules in Section 4.1 using React, Node.js and Supabase, in 2-week Scrum sprints.
- **Testing:** Functional testing and usability testing with pilot users.
- **Configuration management:** Git and GitHub for version control and branching.
- **Documentation and presentation:** Final documentation in IEEE format, milestone submissions and the oral defense.

## 4.3 Deliverables

| Deliverable | Description |
| --- | --- |
| **Milestone 1 documents** | Concept proposal, stakeholder analysis, project charter, scope statement, feasibility review |
| **Milestone 2 documents** | WBS and WBS dictionary, CPM/PERT network diagram, Gantt chart, effort estimation, risk register |
| **ClubHub web application (MVP)** | Working application with the modules in 4.1: React frontend and Node.js API on a free web host, database on Supabase |
| **Source code repository** | GitHub repository with the full code history |
| **Database schema and scripts** | SQL scripts that create the Supabase database structure |
| **Test report** | Results of functional tests and usability tests |
| **User guide** | Short guide for board members and students |
| **Milestone 3 documents** | Configuration management audit, Earned Value Management report, final project documentation in IEEE format, oral defense |

## 4.4 User Acceptance Criteria

The sponsor accepts the deliverables when the following conditions are met:

| # | Criterion | Condition |
| --- | --- | --- |
| **AC1** | Functionality | 100% of must-have user stories pass acceptance tests |
| **AC2** | Survey creation | A board member creates and publishes a survey in under 5 minutes (tested with at least 3 users) |
| **AC3** | Event registration | A student registers for an event in under 1 minute (tested with at least 5 users) |
| **AC4** | Usability | At least 80% of pilot testers rate the platform satisfactory |
| **AC5** | Access control | Students cannot open board-member or staff features; tested for each role |
| **AC6** | Quality | No critical (blocking) defects remain open at final delivery |
| **AC7** | Data protection | Only necessary personal data is collected and a consent notice is shown |
| **AC8** | Course deliverables | Milestones 1, 2 and 3 are submitted on time |

## 4.5 Explicit Scope Exclusions

The project will **not** build the following:

- Event approval workflow (events are added directly by board members)
- Payments or paid event tickets
- Native mobile applications
- Integration with university systems, including university login
- Venue or room booking
- Email or SMS notifications
- Advanced analytics dashboards
- Social features such as chat or comments
