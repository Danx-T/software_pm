-- ============================================================================
-- ClubHub (CLUBHUB-001) — Row-Level Security (RLS) Policies & KVKK Deletion
-- WBS 2.2.1 — Commit #11 (Lead: MT)
-- Requires: database/001_initial_schema.sql
--
-- Enforces:
--   - AC5 / Risk R-06: 3-role isolation (student, board_member, staff)
--   - Club-level isolation: board_member accesses strictly their board_club_id
--   - AC7 / Risk R-04: KVKK data minimization & self-service account erasure
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER avoids recursive RLS lookup on public.users)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_board_club_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT board_club_id FROM public.users WHERE id = auth.uid();
$$;

-- ----------------------------------------------------------------------------
-- Enable RLS on all 7 tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clubs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 1. USERS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS users_select_self ON public.users;
CREATE POLICY users_select_self ON public.users
  FOR SELECT
  USING (id = auth.uid());

DROP POLICY IF EXISTS users_select_staff ON public.users;
CREATE POLICY users_select_staff ON public.users
  FOR SELECT
  USING (public.current_user_role() = 'staff');

DROP POLICY IF EXISTS users_select_board_own_club_members ON public.users;
CREATE POLICY users_select_board_own_club_members ON public.users
  FOR SELECT
  USING (
    public.current_user_role() = 'board_member'
    AND (
      EXISTS (
        SELECT 1 FROM public.memberships m
        WHERE m.user_id = public.users.id
          AND m.club_id = public.current_user_board_club_id()
      )
      OR EXISTS (
        SELECT 1
        FROM public.event_registrations er
        JOIN public.events e ON e.id = er.event_id
        WHERE er.user_id = public.users.id
          AND e.club_id = public.current_user_board_club_id()
      )
    )
  );

DROP POLICY IF EXISTS users_update_self_name_only ON public.users;
CREATE POLICY users_update_self_name_only ON public.users
  FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid()
    AND role = public.current_user_role()
    AND board_club_id IS NOT DISTINCT FROM public.current_user_board_club_id()
  );

DROP POLICY IF EXISTS users_update_staff_role_assignment ON public.users;
CREATE POLICY users_update_staff_role_assignment ON public.users
  FOR UPDATE
  USING (public.current_user_role() = 'staff');

-- ============================================================================
-- 2. CLUBS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS clubs_select_authenticated ON public.clubs;
CREATE POLICY clubs_select_authenticated ON public.clubs
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS clubs_manage_staff_only ON public.clubs;
CREATE POLICY clubs_manage_staff_only ON public.clubs
  FOR ALL
  USING (public.current_user_role() = 'staff')
  WITH CHECK (public.current_user_role() = 'staff');

-- ============================================================================
-- 3. MEMBERSHIPS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS memberships_select_own ON public.memberships;
CREATE POLICY memberships_select_own ON public.memberships
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS memberships_insert_own_pending ON public.memberships;
CREATE POLICY memberships_insert_own_pending ON public.memberships
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
    AND joined_at IS NULL
  );

DROP POLICY IF EXISTS memberships_board_own_club ON public.memberships;
CREATE POLICY memberships_board_own_club ON public.memberships
  FOR SELECT
  USING (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  );

DROP POLICY IF EXISTS memberships_board_update_own_club ON public.memberships;
CREATE POLICY memberships_board_update_own_club ON public.memberships
  FOR UPDATE
  USING (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  )
  WITH CHECK (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  );

DROP POLICY IF EXISTS memberships_select_staff ON public.memberships;
CREATE POLICY memberships_select_staff ON public.memberships
  FOR SELECT
  USING (public.current_user_role() = 'staff');

-- ============================================================================
-- 4. SURVEYS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS surveys_select_published ON public.surveys;
CREATE POLICY surveys_select_published ON public.surveys
  FOR SELECT
  USING (auth.uid() IS NOT NULL AND status = 'published');

DROP POLICY IF EXISTS surveys_manage_board_own_club ON public.surveys;
CREATE POLICY surveys_manage_board_own_club ON public.surveys
  FOR ALL
  USING (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  )
  WITH CHECK (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  );

DROP POLICY IF EXISTS surveys_select_staff ON public.surveys;
CREATE POLICY surveys_select_staff ON public.surveys
  FOR SELECT
  USING (public.current_user_role() = 'staff');

-- ============================================================================
-- 5. SURVEY RESPONSES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS survey_responses_select_own ON public.survey_responses;
CREATE POLICY survey_responses_select_own ON public.survey_responses
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS survey_responses_insert_published_once ON public.survey_responses;
CREATE POLICY survey_responses_insert_published_once ON public.survey_responses
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.surveys s
      WHERE s.id = survey_id
        AND s.status = 'published'
    )
  );

DROP POLICY IF EXISTS survey_responses_select_board_own_club ON public.survey_responses;
CREATE POLICY survey_responses_select_board_own_club ON public.survey_responses
  FOR SELECT
  USING (
    public.current_user_role() = 'board_member'
    AND EXISTS (
      SELECT 1 FROM public.surveys s
      WHERE s.id = survey_responses.survey_id
        AND s.club_id = public.current_user_board_club_id()
    )
  );

DROP POLICY IF EXISTS survey_responses_select_staff ON public.survey_responses;
CREATE POLICY survey_responses_select_staff ON public.survey_responses
  FOR SELECT
  USING (public.current_user_role() = 'staff');

-- ============================================================================
-- 6. EVENTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS events_select_authenticated ON public.events;
CREATE POLICY events_select_authenticated ON public.events
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS events_manage_board_own_club ON public.events;
CREATE POLICY events_manage_board_own_club ON public.events
  FOR ALL
  USING (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  )
  WITH CHECK (
    public.current_user_role() = 'board_member'
    AND club_id = public.current_user_board_club_id()
  );

-- ============================================================================
-- 7. EVENT REGISTRATIONS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS event_registrations_select_own ON public.event_registrations;
CREATE POLICY event_registrations_select_own ON public.event_registrations
  FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS event_registrations_insert_own ON public.event_registrations;
CREATE POLICY event_registrations_insert_own ON public.event_registrations
  FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'registered'
    AND attended = FALSE
  );

DROP POLICY IF EXISTS event_registrations_update_own_cancel ON public.event_registrations;
CREATE POLICY event_registrations_update_own_cancel ON public.event_registrations
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (
    user_id = auth.uid()
    AND status IN ('registered', 'cancelled')
  );

DROP POLICY IF EXISTS event_registrations_board_own_club ON public.event_registrations;
CREATE POLICY event_registrations_board_own_club ON public.event_registrations
  FOR SELECT
  USING (
    public.current_user_role() = 'board_member'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id
        AND e.club_id = public.current_user_board_club_id()
    )
  );

DROP POLICY IF EXISTS event_registrations_board_mark_attendance ON public.event_registrations;
CREATE POLICY event_registrations_board_mark_attendance ON public.event_registrations
  FOR UPDATE
  USING (
    public.current_user_role() = 'board_member'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id
        AND e.club_id = public.current_user_board_club_id()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'board_member'
    AND EXISTS (
      SELECT 1 FROM public.events e
      WHERE e.id = event_registrations.event_id
        AND e.club_id = public.current_user_board_club_id()
    )
  );

DROP POLICY IF EXISTS event_registrations_select_staff ON public.event_registrations;
CREATE POLICY event_registrations_select_staff ON public.event_registrations
  FOR SELECT
  USING (public.current_user_role() = 'staff');

-- ============================================================================
-- KVKK SELF-SERVICE ACCOUNT & PERSONAL DATA DELETION FUNCTION (AC7 / Risk R-04)
-- Called by backend DELETE /api/auth/account (WBS 3.2.1 Commit #18) before
-- removing the auth.users record via Supabase Admin Auth API.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.erase_user_personal_data(target_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- 1. Remove user's personal activity records
  DELETE FROM public.event_registrations WHERE user_id = target_user_id;
  DELETE FROM public.memberships WHERE user_id = target_user_id;
  DELETE FROM public.survey_responses WHERE user_id = target_user_id;

  -- 2. Detach creator/reviewer audit FKs without deleting club content
  UPDATE public.clubs SET created_by = NULL WHERE created_by = target_user_id;
  UPDATE public.memberships SET reviewed_by = NULL WHERE reviewed_by = target_user_id;
  UPDATE public.surveys SET created_by = NULL WHERE created_by = target_user_id;
  UPDATE public.events SET created_by = NULL WHERE created_by = target_user_id;

  -- 3. Erase personal profile record (full_name, email, kvkk_consent)
  DELETE FROM public.users WHERE id = target_user_id;
END;
$$;
