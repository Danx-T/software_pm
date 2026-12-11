# ClubHub Database Schema & Entity-Relationship Diagram (ERD)

| Field | Value |
| --- | --- |
| **Project** | ClubHub (`CLUBHUB-001`) |
| **WBS Work Package** | `2.2.1` — PostgreSQL Database Schema (7 Tables), ERD, RLS Policies & KVKK Privacy Design |
| **Lead Author** | Muhammed Taha ŞEN (`MT`) |
| **SQL Migration** | `database/001_initial_schema.sql` |
| **Hosting Region** | Supabase PostgreSQL — EU Central (`eu-central-1`, KVKK Compliant) |

---

## 1. Entity-Relationship Diagram (7 Core Tables)

```mermaid
erDiagram
    USERS {
        uuid id PK "FK -> auth.users(id)"
        text full_name
        text email UK
        text role "student | board_member | staff"
        uuid board_club_id FK "nullable -> clubs(id)"
        boolean kvkk_consent
        timestamptz kvkk_consent_at
        timestamptz created_at
        timestamptz updated_at
    }

    CLUBS {
        uuid id PK
        text name UK
        text description
        text_array activity_areas
        boolean is_active
        uuid created_by FK "-> users(id)"
        timestamptz created_at
        timestamptz updated_at
    }

    MEMBERSHIPS {
        uuid id PK
        uuid club_id FK "-> clubs(id)"
        uuid user_id FK "-> users(id)"
        text status "pending | active | rejected | inactive"
        timestamptz applied_at
        timestamptz joined_at
        uuid reviewed_by FK "-> users(id)"
        timestamptz updated_at
    }

    SURVEYS {
        uuid id PK
        uuid club_id FK "-> clubs(id)"
        uuid created_by FK "-> users(id)"
        text title
        text description
        boolean is_anonymous
        text status "draft | published | closed"
        jsonb questions "mcq | rating | short_text"
        timestamptz published_at
        timestamptz created_at
        timestamptz updated_at
    }

    SURVEY_RESPONSES {
        uuid id PK
        uuid survey_id FK "-> surveys(id)"
        uuid user_id FK "-> users(id)"
        jsonb answers
        timestamptz submitted_at
    }

    EVENTS {
        uuid id PK
        uuid club_id FK "-> clubs(id)"
        uuid created_by FK "-> users(id)"
        text title
        date event_date
        time event_time
        text location
        text description
        timestamptz created_at
        timestamptz updated_at
    }

    EVENT_REGISTRATIONS {
        uuid id PK
        uuid event_id FK "-> events(id)"
        uuid user_id FK "-> users(id)"
        text status "registered | cancelled"
        boolean attended
        timestamptz registered_at
        timestamptz updated_at
    }

    CLUBS ||--o{ USERS : "board_club_id (assigned board)"
    USERS ||--o{ CLUBS : "created_by (staff)"
    CLUBS ||--o{ MEMBERSHIPS : "has members"
    USERS ||--o{ MEMBERSHIPS : "applies / joins"
    CLUBS ||--o{ SURVEYS : "publishes"
    USERS ||--o{ SURVEYS : "created_by"
    SURVEYS ||--o{ SURVEY_RESPONSES : "collects"
    USERS ||--o{ SURVEY_RESPONSES : "submits once"
    CLUBS ||--o{ EVENTS : "hosts"
    USERS ||--o{ EVENTS : "created_by"
    EVENTS ||--o{ EVENT_REGISTRATIONS : "has attendees"
    USERS ||--o{ EVENT_REGISTRATIONS : "registers / attends"
```

---

## 2. Key Schema Design Decisions

- **Exact 7-Table Baseline (Milestone 2 §3.2 ILF = 7):** `users`, `clubs`, `memberships`, `surveys`, `survey_responses`, `events`, and `event_registrations`.
- **Flexible Survey Questions (`surveys.questions` JSONB):** Supports all 3 required question types without extra join tables:
  ```json
  [
    { "id": "q1", "type": "mcq", "prompt": "Preferred event day?", "options": ["Mon", "Wed", "Fri"], "required": true },
    { "id": "q2", "type": "rating", "prompt": "Rate last workshop (1-5)", "min": 1, "max": 5, "required": true },
    { "id": "q3", "type": "short_text", "prompt": "Topic suggestions?", "required": false }
  ]
  ```
- **Database-Level Integrity Guards:**
  - `uq_memberships_club_user (club_id, user_id)` — prevents duplicate membership applications to the same club (`WBS 4.1.2`).
  - `uq_survey_responses_survey_user (survey_id, user_id)` — enforces one response per student per survey at the DB level (`WBS 4.2.1`).
  - `uq_event_registrations_event_user (event_id, user_id)` — prevents duplicate event registrations (`WBS 4.3.1`).
- **KVKK Minimal PII (`R-04` / `AC7`):** `users` stores only `full_name`, `email`, `role`, `board_club_id`, and `kvkk_consent` / `kvkk_consent_at`. All child personal rows cascade on account deletion (`ON DELETE CASCADE`), detailed in Commit `#11`.
