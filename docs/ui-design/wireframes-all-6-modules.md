# Responsive Desktop & Mobile Wireframes (All 6 MVP Modules)

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.2.2` — Responsive Desktop/Mobile Wireframes & React Component Specification |
| **Lead Author** | Devran DUMAN (`DD`) — Business Analyst |
| **Target Viewports** | Desktop (`≥ 1024px`), Tablet (`768px–1023px`), Mobile (`375px–767px`) |
| **Usability KPIs** | `AC2` (<5 min survey creation), `AC3` (<1 min event registration), `AC4` (≥80% satisfaction), `AC5` (3-role menu isolation), `AC7` (KVKK consent + self-service delete) |

---

## 0. Global Layout & Role-Based Navigation Shell (`AC5`)

### Desktop Top Bar (`≥ 1024px`)

```text
+----------------------------------------------------------------------------------+
| [ClubHub]   Clubs | Events | Surveys | [Role-Specific Links]    [Name ▾] [Exit] |
+----------------------------------------------------------------------------------+
```

### Mobile Top Bar + Drawer (`375px`)

```text
+----------------------------------+     +----------------------------------+
| [ClubHub]                   [☰]  | --> | [ClubHub]                   [✕]  |
+----------------------------------+     |----------------------------------|
                                         | • Clubs                          |
                                         | • Events                         |
                                         | • Surveys                        |
                                         | • My Memberships / Registrations |
                                         | • [Board Panel / Staff Panel]*   |
                                         | • Account Settings (KVKK Delete) |
                                         | • Log Out                        |
                                         +----------------------------------+
```

**Role Navigation Visibility (`AC5`):**
- `student`: `Clubs`, `My Memberships`, `Events`, `My Registrations`, `Surveys`, `Account Settings`
- `board_member`: Student links + `Board: Members`, `Board: Surveys`, `Board: Events`, `Board: Reports & CSV`
- `staff`: `Clubs`, `Staff: Manage Clubs & Boards`, `Staff: All-Club Reports & CSV`, `Account Settings`

---

## 1. Module 1 — Auth, KVKK Consent Modal & Account Deletion (`WBS 3.2.1`)

### 1.1 Signup Screen + KVKK Consent Modal (Desktop & Mobile)

```text
Desktop (Centered Card 460px)             Mobile (Full-Width 375px)
+------------------------------------+    +------------------------------+
|           Create Account           |    |        Create Account        |
| Full Name:  [___________________]  |    | Full Name                    |
| Email:      [___________________]  |    | [__________________________] |
| Password:   [___________________]  |    | Email                        |
|                                    |    | [__________________________] |
| [x] I read & accept the KVKK       |    | Password                     |
|     Disclosure Notice (View Modal) |    | [__________________________] |
|     Data region: Supabase EU       |    | [x] Accept KVKK Notice (EU)  |
|                                    |    | [   Read KVKK Disclosure   ] |
| [         Sign Up (Primary)      ] |    | [         Sign Up          ] |
| Already have an account? Log in    |    | Already have account? Log in |
+------------------------------------+    +------------------------------+
```

**KVKK Disclosure Modal (`AC7`):**
- States collected PII strictly: **Full Name & Email only** (data minimization).
- States hosting region: **Supabase EU Central (`eu-central-1`)**.
- States right to self-service erasure at any time from **Account Settings**.
- Submit button remains **disabled** until explicit consent checkbox is ticked.

### 1.2 Account Settings & Self-Service Account Deletion (`AC7`)

```text
+-------------------------------------------------------+
| Account Settings                                      |
| Name: Ayşe Yılmaz   Email: ayse@halic.edu.tr          |
| Role: Student       KVKK Consent: Accepted (2026-...) |
|-------------------------------------------------------|
| Danger Zone (KVKK Right to Erasure)                   |
| Deleting your account permanently erases your name,   |
| email, memberships, registrations, and survey entries.|
| [ Delete My Account (Red) ]                           |
+-------------------------------------------------------+
              │ (Click opens Confirmation Modal)
              ▼
+-----------------------------------------+
| Confirm Permanent Account Deletion      |
| Type "DELETE" to confirm: [___________] |
| [ Cancel ]      [ Permanently Delete ]  |
+-----------------------------------------+
```

---

## 2. Module 2 — Club Directory & Staff Management (`WBS 4.1.1`)

### 2.1 Student Club Directory (Desktop 3-Col Grid / Mobile 1-Col Stack)

```text
Desktop:
+----------------------+  +----------------------+  +----------------------+
| Robotics Club        |  | Software & AI Club   |  | Photography Club     |
| AI, Hardware, IoT    |  | Web, Cloud, Mobile   |  | Media, Exhibitions   |
| "Hands-on robotics.."|  | "Weekly coding..."   |  | "Campus photo..."    |
| [View] [Apply]       |  | [View] [Applied ✓]   |  | [View] [Apply]       |
+----------------------+  +----------------------+  +----------------------+
```

### 2.2 Staff Club CRUD & Board Assignment Panel (`staff` only)

```text
+-------------------------------------------------------------------------+
| Staff Management Panel                            [ + Create New Club ] |
|-------------------------------------------------------------------------|
| Club Name        | Activity Areas   | Assigned Board       | Actions    |
|------------------|------------------|----------------------|------------|
| Robotics Club    | AI, Hardware     | Ali Demir (Revoke)   | [Edit]     |
| Software & AI    | Web, Mobile      | [Assign User ▾][Set] | [Edit]     |
+-------------------------------------------------------------------------+
```

---

## 3. Module 3 — Membership Applications & Active Roster (`WBS 4.1.2`)

### 3.1 Student "My Memberships"

```text
+------------------------------------------------------------+
| My Club Memberships                                        |
| • Software & AI Club   | Status: [Active]   | Joined: ...  |
| • Robotics Club        | Status: [Pending]  | Applied: ... |
| • Photography Club     | Status: [Inactive] | Joined: ...  |
+------------------------------------------------------------+
```

### 3.2 Board Member Approval Queue & Active Roster (Own Club Only)

```text
+-----------------------------------------------------------------------+
| Software & AI Club — Membership Management                            |
| [ Pending Applications (2) ]   [ Active & Past Members (18) ]         |
|-----------------------------------------------------------------------|
| Pending Queue:                                                        |
| Zeynep Kaya (zeynep@halic.edu.tr) | Applied 12.11 | [Approve][Reject] |
|-----------------------------------------------------------------------|
| Active Roster:                                                        |
| Name          | Email             | Joined     | Status | Action      |
| Mehmet Can    | mehmet@halic.edu  | 01.11.2026 | Active | [Deactivate]|
+-----------------------------------------------------------------------+
```

---

## 4. Module 4 — Dynamic Survey Builder & Student Form (`WBS 4.2.1`)

### 4.1 Board Survey Builder (`< 5 Minutes` Target — `AC2`)

```text
+-----------------------------------------------------------------------+
| Create New Survey                                                     |
| Title: [ Post-Workshop Feedback Survey_____________________________ ] |
| Response Mode: (●) Anonymous (identity hidden)  ( ) Linked to Account |
|-----------------------------------------------------------------------|
| Q1 [Multiple Choice ▾]  Prompt: [ Preferred session day?___________ ] |
|    Options: [Mon] [Wed] [Fri] [+ Add Option]              [Remove Q]  |
| Q2 [Rating 1–5      ▾]  Prompt: [ Rate the workshop quality________ ] |
| Q3 [Short Text      ▾]  Prompt: [ Suggestions for next topic?______ ] |
|                                                                       |
| [ + Add Question ]                 [ Save Draft ]  [ Publish Survey ] |
+-----------------------------------------------------------------------+
```

### 4.2 Student Active Surveys & One-Time Fill Form

```text
+------------------------------------------------------+
| Post-Workshop Feedback Survey                        |
| Badge: [ 🔒 Anonymous Response ] (or [ 👤 Identified ])|
|------------------------------------------------------|
| 1. Preferred session day?  ( ) Mon  (●) Wed  ( ) Fri |
| 2. Rate workshop quality:  [1] [2] [3] [4] [★5]      |
| 3. Suggestions: [__________________________________] |
|                                                      |
| [ Submit Response (One-Time Only) ]                  |
+------------------------------------------------------+
(After submit → card shows "✓ Already Submitted" and disables re-submission)
```

---

## 5. Module 5 — Events, 1-Click Registration & Attendance (`WBS 4.3.1`)

### 5.1 Student Event List (`< 1 Minute` 1-Click Flow — `AC3`)

```text
Mobile (375px) — Single Tap Register / Cancel:
+----------------------------------------+
| Upcoming Campus Events  [My Regs (2)]  |
|----------------------------------------|
| React & Supabase Workshop              |
| Software & AI Club • 20.11.2026 14:00  |
| Location: Block B Lab 204              |
| Registered: 24 students                |
| [        Register (1-Click)          ] |
|----------------------------------------|
| Annual Robotics Showcase               |
| Robotics Club • 25.11.2026 16:00       |
| Registered: 41 students (You're in ✓)  |
| [        Cancel Registration         ] |
+----------------------------------------+
```

### 5.2 Board Event Creator & Post-Event Attendance Sheet

```text
+--------------------------------------------------------------------+
| React & Supabase Workshop — Attendance Checklist                   |
| Registered Students (24)                [ Save Attendance (Blue) ] |
|--------------------------------------------------------------------|
| [x] Ayşe Yılmaz      (ayse@halic.edu.tr)      Status: Attended     |
| [x] Mehmet Can       (mehmet@halic.edu.tr)    Status: Attended     |
| [ ] Zeynep Kaya      (zeynep@halic.edu.tr)    Status: Absent       |
+--------------------------------------------------------------------+
```

---

## 6. Module 6 — Summary Reports & UTF-8 BOM CSV Export (`WBS 4.4.1`)

```text
+--------------------------------------------------------------------------+
| Club Summary Reports (Board: Own Club | Staff: All Clubs)                |
|                                       [ ⬇ Export Member List (CSV) ]     |
|--------------------------------------------------------------------------|
| [ Active Members: 38 ]   [ Total Events: 6 ]   [ Avg Attendance: 84% ]   |
|--------------------------------------------------------------------------|
| Event Participation Summary:                                             |
| Event Name               | Date       | Registered | Attended | Rate     |
| React Workshop           | 20.11.2026 |         24 |       21 |   87.5%  |
|--------------------------------------------------------------------------|
| Survey Summary (Simple Live Aggregates — No Heavy BI Charts):            |
| • Post-Workshop Feedback (19 responses) — Avg Rating: 4.6 / 5            |
|   Top Day: Wed (11), Fri (5), Mon (3)                                    |
+--------------------------------------------------------------------------+
```

**Mobile Table Rule:** All report tables wrap inside `.table-responsive { overflow-x: auto; }` so zero horizontal page overflow occurs on `375px` mobile screens.
