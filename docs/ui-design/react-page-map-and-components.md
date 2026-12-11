# React Page Map & Shared Component Specification

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.2.2` — Responsive Desktop/Mobile Wireframes & React Component Specification |
| **Lead Author** | Devran DUMAN (`DD`) — Business Analyst |
| **Frontend Stack** | React 18 + Vite + React Router v6 + Responsive CSS (`frontend/src/`) |

---

## 1. React Route & Page Map (`frontend/src/pages/`)

Every page maps 1-to-1 to the 6 approved MVP modules and enforces role-based route guards (`AC5`).

| Route Path | Page Component | Allowed Roles | WBS | Planned Commit |
| --- | --- | --- | --- | --- |
| `/login` | `pages/auth/LoginPage.jsx` | Public | `3.2.1` | `#19` |
| `/signup` | `pages/auth/SignupPage.jsx` | Public | `3.2.1` | `#19` |
| `/account` | `pages/auth/AccountSettingsPage.jsx` | `student`, `board_member`, `staff` | `3.2.1` | `#20` |
| `/clubs` | `pages/clubs/ClubDirectoryPage.jsx` | `student`, `board_member`, `staff` | `4.1.1` | `#23` |
| `/staff/clubs` | `pages/clubs/StaffClubManagementPage.jsx` | `staff` only | `4.1.1` | `#23` |
| `/memberships` | `pages/memberships/MyMembershipsPage.jsx` | `student`, `board_member` | `4.1.2` | `#26` |
| `/board/members` | `pages/memberships/BoardMembershipQueuePage.jsx` | `board_member` only | `4.1.2` | `#26` |
| `/surveys` | `pages/surveys/StudentSurveysPage.jsx` | `student`, `board_member` | `4.2.1` | `#32` |
| `/board/surveys` | `pages/surveys/BoardSurveyBuilderPage.jsx` | `board_member` only | `4.2.1` | `#31` |
| `/events` | `pages/events/EventsListPage.jsx` | `student`, `board_member` | `4.3.1` | `#36` |
| `/my-registrations` | `pages/events/MyRegistrationsPage.jsx` | `student`, `board_member` | `4.3.1` | `#36` |
| `/board/events` | `pages/events/BoardEventsAttendancePage.jsx` | `board_member` only | `4.3.1` | `#36` |
| `/reports` | `pages/reports/SummaryReportsPage.jsx` | `board_member`, `staff` | `4.4.1` | `#39` |

---

## 2. Shared UI Components (`frontend/src/components/`)

| Component | File Path | Responsibility |
| --- | --- | --- |
| **Navbar** | `components/Navbar.jsx` | Responsive desktop top bar + mobile drawer (`< 768px`); renders only links authorized for `role` (`AC5`). |
| **ProtectedRoute** | `components/ProtectedRoute.jsx` | Redirects unauthenticated users to `/login` and blocks unauthorized roles with a clear 403 access denied view. |
| **KvkkConsentModal** | `components/KvkkConsentModal.jsx` | Displays KVKK data minimization notice (name + email only), Supabase EU region (`eu-central-1`), and erasure rights (`AC7`). |
| **ConfirmDeleteModal** | `components/ConfirmDeleteModal.jsx` | Two-step confirmation modal (`DELETE` text input) for self-service KVKK account erasure (`AC7`). |
| **StatusBadge** | `components/StatusBadge.jsx` | Consistent color-coded pills for membership (`pending`/`active`/`rejected`/`inactive`), survey (`draft`/`published`/`closed`), and anonymity (`Anonymous`/`Identified`). |
| **ResponsiveTable** | `components/ResponsiveTable.jsx` | Horizontally scrollable wrapper (`.table-responsive`) ensuring clean rendering on `375px` mobile viewports. |
| **AlertBanner** | `components/AlertBanner.jsx` | Clear, non-technical success and error messages for form submissions and API responses. |
| **EmptyState** | `components/EmptyState.jsx` | Friendly placeholder when a club has no pending applications, active surveys, or upcoming events. |
| **LoadingSpinner** | `components/LoadingSpinner.jsx` | Consistent loading indicator for async API requests. |

---

## 3. Shared Context & Services (`frontend/src/context/` & `frontend/src/services/`)

| Module | File Path | Responsibility |
| --- | --- | --- |
| **AuthContext** | `context/AuthContext.jsx` | Holds active session JWT, user profile (`id`, `full_name`, `email`, `role`, `board_club_id`, `kvkk_consent`), and exposes `login`, `signup`, `logout`, and `deleteAccount`. |
| **API Client** | `services/api.js` | Thin `fetch` wrapper pointing to `VITE_API_BASE_URL`, automatically attaching `Authorization: Bearer <token>` and handling JSON / CSV blob downloads. |

---

## 4. Responsive Breakpoints & Scope Guard

- **Breakpoints:** Mobile-first base (`375px+`), Tablet (`@media (min-width: 768px)`), Desktop (`@media (min-width: 1024px)`).
- **Speed Targets:** Survey creation (`BoardSurveyBuilderPage`) keeps all controls on one screen with inline question adders (`< 5 min` — `AC2`). Event registration (`EventsListPage`) provides a single-tap primary button (`< 1 min` — `AC3`).
- **Scope Exclusions Verified (§4.5):** No BI chart libraries, no chat/comment boxes, no payment/checkout screens, no room booking calendar, and no event approval queue.
