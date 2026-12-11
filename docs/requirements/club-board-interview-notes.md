# Club Board & Student Interview Notes

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.1.1` — Club Board Interviews, User Stories & GitHub Projects Backlog Setup |
| **Author / Lead** | Devran DUMAN (`DD`) — Business Analyst |
| **Period** | Week 3 (Days 11–15) |
| **Stakeholders Consulted** | S3 Club Board Members (4 student clubs), S4 Students (6 club members), S5 SKS Directorate (summary requirements) |

---

## 1. Interview Objectives

Before finalizing the Product Backlog, short structured interviews (15–20 minutes each) were conducted with active student club officers and students at Haliç University to:

1. Understand how clubs currently manage membership applications, event registrations, attendance, and post-event surveys.
2. Identify recurring operational bottlenecks and data loss issues during annual board handovers.
3. Validate the 6 MVP modules defined in Scope §4.1 and separate must-have workflows from out-of-scope wishes (Risk `R-03`).

---

## 2. Current Workflow & Pain Points Summary

### 2.1 Club Board Members (`S3`)

- **Scattered Tools:** Clubs use Google Forms for membership sign-ups, WhatsApp/Telegram groups for announcements, and manually copied Excel sheets for member lists and attendance.
- **Handover Data Loss:** Files are stored in personal Google Drives of former presidents/secretaries; when boards change each academic year, historical membership and attendance data is frequently lost.
- **Survey Fatigue & Duplicate Entries:** Board members need a quick way (under 5 minutes) to create short feedback forms with multiple-choice, 1–5 rating, and open-ended text questions, while preventing the same student from voting multiple times.
- **Excel Export Friction:** When SKS Directorate requests active member rosters, exported CSV files often break Turkish characters (`ç, ğ, ı, İ, ö, ş, ü`) in Microsoft Excel unless encoded with UTF-8 BOM.
- **Direct Event Creation:** Boards emphasized that they need to publish club events directly without waiting on a multi-step platform approval workflow.

### 2.2 Students (`S4`)

- **Simple Onboarding:** Students do not want lengthy registration forms or unnecessary personal data fields; name, email, and password with a clear KVKK notice are preferred.
- **Fast Event Sign-Up:** Students want to browse upcoming club events on their phones and register (or cancel) with a single tap in under 1 minute, then see all their registrations in one place.
- **Survey Privacy Clarity:** Students want to know clearly before submitting a survey whether their response is anonymous or linked to their account.
- **Membership Visibility:** Students often do not know whether their club application was approved or still pending.

### 2.3 SKS / Student Affairs Staff (`S5`)

- **Club Governance:** SKS staff need to create official club profiles and assign or revoke club board members so only authorized officers can manage a club's data.
- **Cross-Club Visibility:** SKS staff need clean, live summary numbers (active members, event participation, survey counts) across all clubs without chasing spreadsheets.

---

## 3. Validated MVP Priorities (Mapped to Scope §4.1)

| Priority | Module | WBS | Key Interview Takeaway |
| --- | --- | --- | --- |
| **P0** | User Auth, 3-Role RBAC & KVKK | `3.2.1` | Minimal PII (name + email only), mandatory KVKK consent + EU region notice, self-service account deletion (`AC7`), strict role isolation (`AC5`). |
| **P0** | Club Management | `4.1.1` | Public club directory for students; only SKS/Staff can create/edit clubs and assign/revoke board members. |
| **P0** | Club Membership | `4.1.2` | Apply once per club, board approve/reject queue, auto-recorded join date, deactivate member option, strict club-level isolation. |
| **P1** | Survey Engine | `4.2.1` | Dynamic builder (<5 min — `AC2`) with MCQ, rating, and short-text questions; explicit anonymous/identified flag; one response per student; simple result summary. |
| **P1** | Events & Attendance | `4.3.1` | Direct event creation by board; one-click student register/cancel (<1 min — `AC3`); live attendee count; post-event attendance checklist. |
| **P1** | Summary Reports & CSV | `4.4.1` | Live aggregates (board: own club, staff: all clubs) + Excel-safe UTF-8 BOM CSV download for member rosters. |

---

## 4. Out-of-Scope Requests Deferred to v2.0 Wishlist (Risk `R-03`)

During interviews, several nice-to-have ideas were raised. Per Scope §4.5 and Risk `R-03` (Scope Creep Avoidance), none of the following will be added to the 180-hour MVP; they are logged for a potential post-course **v2.0** release:

- Multi-step event approval workflow by advisors/SKS before an event goes live
- Campus room, hall, or amphitheater booking integration
- Automated email or SMS event reminders
- Paid event ticketing or club fee collection
- Native iOS / Android mobile apps (MVP is responsive web only)
- University OBS / institutional SSO login integration
- Advanced BI charts / analytics dashboards
- Social comments, likes, or in-app club chat
