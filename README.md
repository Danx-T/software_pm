# ClubHub (`CLUBHUB-001`)

> **Survey, Membership and Participation Management Platform for Student Clubs**  
> Haliç University — SEN4100 Software Project Management

ClubHub replaces scattered spreadsheets and messaging groups with a single responsive web platform where student clubs manage **memberships**, **surveys**, **events & attendance**, and **Excel-compatible summary reports** with KVKK-compliant data minimization.

---

## Tech Stack

- **Frontend:** React (Vite) — Responsive desktop & mobile web UI
- **Backend:** Node.js + Express REST API
- **Database & Auth:** Supabase (PostgreSQL, EU region, Row-Level Security, Managed Auth)
- **Version Control & Board:** Git, GitHub, and GitHub Projects (Scrum, 2-week Sprints)

---

## 6 Core MVP Modules (100% Scope)

1. **User Authentication, 3-Role RBAC & KVKK** (`WBS 3.2.1`) — Email/password signup & login, 3 roles (`student`, `board_member`, `staff`), explicit KVKK consent logging, EU data region notice, self-service account deletion.
2. **Club Management** (`WBS 4.1.1`) — Public club directory; staff-only club CRUD and board member assignment.
3. **Club Membership** (`WBS 4.1.2`) — Student applications, board approve/reject queue, join dates, active/inactive member roster.
4. **Survey Engine** (`WBS 4.2.1`) — Dynamic survey builder (MCQ, rating, short-text stored as JSONB), anonymous/identified toggle, one-response-per-student lock, result summary.
5. **Events & Attendance Tracking** (`WBS 4.3.1`) — Direct event creation by boards, one-click student register/cancel, live counts, post-event attendance checklist.
6. **Summary Reports & UTF-8 BOM CSV Export** (`WBS 4.4.1`) — Live aggregates (board: own club; staff: all clubs) + Excel-safe Turkish-character CSV member roster export.

---

## Repository Structure

```text
software_pm/
├── backend/                # Node.js + Express REST API
│   ├── src/
│   │   ├── config/         # Environment & Supabase client configuration
│   │   ├── controllers/    # Route handlers per MVP module
│   │   ├── middleware/     # Auth verification & 3-role RBAC guards
│   │   ├── routes/         # Modular Express routers
│   │   ├── app.js          # Express application setup
│   │   └── server.js       # HTTP server entry point
│   ├── .env.example
│   └── package.json
├── frontend/               # React + Vite responsive web app
│   ├── src/
│   │   ├── components/     # Shared UI components (navbar, modals, tables)
│   │   ├── pages/          # Module pages by role
│   │   ├── services/       # API & auth helpers
│   │   ├── styles/         # Global responsive stylesheet
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── docs/                   # Milestone 1, Milestone 2, Requirements, QA & M3 docs
```

---

## Local Development Setup

### 1. Backend API

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Default API URL: `http://localhost:4000`

### 2. Frontend Web App

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Default Web URL: `http://localhost:5173`

---

## Git & Branching Rules

- `main` and `dev` are protected branches.
- Work is created in WBS-prefixed branches from `dev` (e.g., `feat/3.1.1-project-setup`, `docs/1.1.1-m1-charter`) and merged via peer-reviewed Pull Requests.

---

## Project Squad

| Code | Member | Student ID | Role |
| --- | --- | --- | --- |
| **DT** | Danyal TUNÇ | `23091390009` | Project Manager / Developer & Tester |
| **DD** | Devran DUMAN | `22092090021` | Business Analyst / Developer & Tester |
| **MT** | Muhammed Taha ŞEN | `22092090030` | Lead Developer / Tester |
