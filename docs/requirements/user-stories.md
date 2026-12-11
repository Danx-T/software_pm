# Initial User Stories & Acceptance Criteria (All 6 MVP Modules)

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.1.1` — Club Board Interviews, User Stories & GitHub Projects Backlog Setup |
| **Author / Lead** | Devran DUMAN (`DD`) — Business Analyst |
| **Traceability** | 100% mapped to Milestone 1 Scope §4.1 and Acceptance Criteria `AC1`–`AC7` |

---

## Module 1 — User Management, 3-Role RBAC & KVKK (`WBS 3.2.1`)

### US-101: Student Registration with KVKK Consent
- **As a** student, **I want to** register using only my full name, email, and password after reading and accepting the KVKK notice, **so that** I can use ClubHub safely without sharing unnecessary personal data.
- **Priority:** Must-Have (`AC1`, `AC7`)
- **Acceptance Criteria:**
  - Registration form collects only full name, email, and password (no extra PII fields).
  - KVKK disclosure modal/text clearly states data minimization, EU cloud hosting region (Supabase EU), and deletion rights.
  - Submitting without checking the explicit consent box is blocked.
  - Upon signup, consent timestamp is stored in the database and the user receives the default `student` role.

### US-102: Email & Password Login and Session Handling
- **As a** registered user (student, board member, or staff), **I want to** log in with my email and password, **so that** I can access features allowed for my role.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Valid credentials authenticate via Supabase Auth and redirect the user to their role-appropriate dashboard.
  - Invalid credentials return a clear, non-technical error message.
  - Users can log out and end their session cleanly.

### US-103: Role-Based Access Control (3 Roles)
- **As a** system stakeholder, **I want** navigation menus, API routes, and database rows to enforce role permissions (`student`, `board_member`, `staff`), **so that** students cannot open board or staff features and board members only manage their own club.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Navigation UI only displays pages authorized for the logged-in role.
  - Direct API calls by a `student` to board or staff endpoints return HTTP `403 Forbidden`.
  - Direct API calls by a `board_member` targeting another club's data return HTTP `403 Forbidden` (enforced by both API middleware and Supabase RLS).

### US-104: Self-Service Account & Personal Data Deletion (KVKK)
- **As a** user, **I want to** delete my own account from account settings after a confirmation prompt, **so that** my personal data is erased in compliance with KVKK.
- **Priority:** Must-Have (`AC1`, `AC7`)
- **Acceptance Criteria:**
  - Account settings screen provides a "Delete My Account" button with an explicit confirmation modal.
  - Confirming deletion removes the user's PII (name, email) and associated personal records according to the KVKK deletion cascade rules.
  - The user is immediately logged out and cannot log back in with the deleted credentials.

---

## Module 2 — Club Management (`WBS 4.1.1`)

### US-201: Browse Club Directory
- **As a** student, **I want to** browse a list of campus clubs and view each club's name, description, and activity areas, **so that** I can decide which clubs to join.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Club directory displays all active clubs cleanly on both desktop and mobile browsers.
  - Selecting a club opens its profile details (name, description, activity areas).

### US-202: Create and Edit Club Profiles (Staff Only)
- **As an** SKS/staff member, **I want to** create new club profiles and edit existing club details, **so that** official campus clubs are accurately represented on ClubHub.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Only users with the `staff` role can access club creation/editing endpoints and UI controls.
  - Required fields (name, description, activity areas) are validated before saving.
  - Created or updated clubs immediately appear in the Club Directory.

### US-203: Assign and Revoke Club Board Members (Staff Only)
- **As an** SKS/staff member, **I want to** assign registered users as board members of a specific club and revoke their board access when boards change, **so that** club management permissions stay up to date.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Only `staff` users can assign or revoke `board_member` status for a club.
  - An assigned board member gains management access strictly for that club.
  - Revoking a board member immediately removes their management access to that club.

---

## Module 3 — Club Membership (`WBS 4.1.2`)

### US-301: Apply to Join a Club & View My Memberships
- **As a** student, **I want to** submit a membership application to a club and view my application/membership statuses, **so that** I know which clubs I belong to or am waiting on.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - A student can apply to a club with one action from the club profile/directory.
  - Duplicate active or pending applications to the same club are prevented.
  - The "My Memberships" view shows each club with its current status (`pending`, `active`, `rejected`, or `inactive`) and join date once approved.

### US-302: Review Membership Applications (Board Only)
- **As a** club board member, **I want to** approve or reject pending membership applications for my own club, **so that** our club roster stays accurate.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Board members only see pending applications submitted to their assigned club.
  - Approving an application sets status to `active` and automatically records the `joined_at` timestamp.
  - Rejecting an application updates status to `rejected` and removes it from the pending queue.

### US-303: View Active Member Roster & Deactivate Members (Board Only)
- **As a** club board member, **I want to** view my club's member list with join dates and statuses, and deactivate a member when needed, **so that** our active roster reflects current participation.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Member list displays full name, email, join date, and status (`active` / `inactive`).
  - Clicking "Deactivate" changes the member's status to `inactive` without deleting historical attendance records.

---

## Module 4 — Survey Engine (`WBS 4.2.1`)

### US-401: Create and Publish a Survey (<5 Minutes)
- **As a** club board member, **I want to** create and publish a survey with multiple-choice, rating, and short-text questions and specify whether responses are anonymous or identified, **so that** I can collect student feedback in under 5 minutes.
- **Priority:** Must-Have (`AC1`, `AC2`, `AC7`)
- **Acceptance Criteria:**
  - Builder supports adding multiple-choice (MCQ), numeric rating (1–5), and short-text questions dynamically (stored as JSONB).
  - Board member explicitly chooses `anonymous` or `identified` response mode before publishing.
  - Published surveys immediately become visible in students' active survey list.
  - Workflow is streamlined so a board member can create and publish a 3–5 question survey in under 5 minutes (`AC2`).

### US-402: Answer an Active Survey Once
- **As a** student, **I want to** view active surveys, clearly see whether my answer is anonymous or linked to my account, and submit my response once, **so that** my feedback is counted fairly and transparently.
- **Priority:** Must-Have (`AC1`, `AC7`)
- **Acceptance Criteria:**
  - Survey form clearly displays a badge/notice indicating "Anonymous Response" or "Linked to Your Account".
  - After submitting, the student cannot submit a second response to the same survey (enforced in UI, API, and PostgreSQL unique constraint).

### US-403: View Survey Result Summary (Board Only)
- **As a** club board member, **I want to** view a clear summary of responses for my club's surveys, **so that** we can evaluate feedback without exporting raw data to spreadsheets.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Summary shows total response count, option counts/percentages for MCQ questions, average score for rating questions, and the list of short-text responses.
  - For anonymous surveys, respondent identities are never exposed in the summary.

---

## Module 5 — Events & Participation Tracking (`WBS 4.3.1`)

### US-501: Create and Edit Club Events Directly (Board Only)
- **As a** club board member, **I want to** create and edit events with title, date, time, location, and description directly, **so that** students can sign up immediately.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Board member can create/edit events for their own club with title, date, time, location, and description.
  - No approval workflow or room booking step is required (per Scope §4.5).

### US-502: One-Click Event Registration & Cancellation (<1 Minute)
- **As a** student, **I want to** register for an upcoming event with a single click, view my registered events, and cancel if I cannot attend, **so that** signing up takes less than 1 minute.
- **Priority:** Must-Have (`AC1`, `AC3`)
- **Acceptance Criteria:**
  - Event list displays upcoming events on desktop and mobile with a clear "Register" / "Cancel Registration" button.
  - Duplicate registrations by the same student for the same event are prevented.
  - Live registration count updates immediately upon registration or cancellation.
  - "My Registrations" screen lists all events the student is registered for.
  - End-to-end registration takes under 1 minute (`AC3`).

### US-503: Mark Event Attendance Checklist (Board Only)
- **As a** club board member, **I want to** mark registered students as "Attended" or "Did Not Attend" after an event, **so that** actual participation is recorded accurately.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Attendance sheet lists all students registered for the board member's event.
  - Board member can toggle attendance status and save changes reliably.
  - Saved attendance updates the event participation summary immediately.

---

## Module 6 — Summary Reports & Excel-Compatible CSV Export (`WBS 4.4.1`)

### US-601: View Club Summary Reports (Board) & Cross-Club Overview (Staff)
- **As a** club board member or SKS staff member, **I want to** view live summaries of event participation, active memberships, and survey results, **so that** I can monitor club activity accurately.
- **Priority:** Must-Have (`AC1`, `AC5`)
- **Acceptance Criteria:**
  - Board members see live event participation counts (registered vs. attended), active member counts/roster, and survey summary metrics strictly for their own club.
  - Staff members see a cross-club overview summarizing all clubs.
  - Tables remain readable on both desktop and mobile viewports.

### US-602: Export Member Roster as Excel-Safe UTF-8 BOM CSV
- **As a** club board member or SKS staff member, **I want to** download a club's member list as a CSV file that opens cleanly in Microsoft Excel with Turkish characters intact, **so that** I can archive or share official rosters easily.
- **Priority:** Must-Have (`AC1`)
- **Acceptance Criteria:**
  - Clicking "Export Member List (CSV)" downloads a `.csv` file prefixed with UTF-8 BOM (`\uFEFF`).
  - Turkish characters (`ç, ğ, ı, İ, ö, ş, ü`) render properly when opened directly in Microsoft Excel.
  - Access is restricted to authorized board members (own club only) and staff.
