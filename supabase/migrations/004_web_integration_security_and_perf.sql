-- Atrium Website Integration — Strictly Additive Schema, Security & Performance Migration
-- Safe for the live management database: does NOT alter, drop, or touch any existing
-- management-app tables, triggers, RLS policies, or RPCs.

BEGIN;

-- ============================================================================
-- 1. Isolated Website Tables (public.web_* with strict RLS & revoked anon grants)
-- ============================================================================

-- 1a. Consulting client assignment roster for Atrium (separate from tenant CRM tables)
CREATE TABLE IF NOT EXISTS public.web_client_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  email TEXT,
  status TEXT NOT NULL DEFAULT 'prospect' CHECK (
    status IN ('prospect', 'active', 'paused', 'completed', 'archived')
  ),
  package_code TEXT CHECK (
    package_code IS NULL OR package_code IN ('diagnostic', 'social-starter', 'restructure', 'retainer')
  ),
  reference_code TEXT UNIQUE,
  assigned_consultant TEXT,
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT web_client_assignments_identity_chk CHECK (user_id IS NOT NULL OR email IS NOT NULL)
);

-- 1b. Website diagnostic bookings (durable replacement for local bookings.jsonl)
CREATE TABLE IF NOT EXISTS public.web_diagnostic_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  business TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  challenge TEXT NOT NULL,
  package_interest TEXT NOT NULL DEFAULT 'diagnostic' CHECK (
    package_interest IN ('', 'diagnostic', 'social-starter', 'restructure', 'retainer')
  ),
  language TEXT NOT NULL DEFAULT 'fr' CHECK (language IN ('fr', 'ar', 'en')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (
    status IN ('new', 'contacted', 'scheduled', 'converted', 'closed')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 1c. Link quiz assessments optionally to authenticated users & management-app accounts
ALTER TABLE public.assessments
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS account_id UUID REFERENCES public.accounts(id) ON DELETE SET NULL;

-- ============================================================================
-- 2. Dedicated updated_at trigger function (isolated from management-app triggers)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.web_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_web_client_assignments_updated_at ON public.web_client_assignments;
CREATE TRIGGER trg_web_client_assignments_updated_at
  BEFORE UPDATE ON public.web_client_assignments
  FOR EACH ROW EXECUTE FUNCTION public.web_touch_updated_at();

DROP TRIGGER IF EXISTS trg_web_diagnostic_bookings_updated_at ON public.web_diagnostic_bookings;
CREATE TRIGGER trg_web_diagnostic_bookings_updated_at
  BEFORE UPDATE ON public.web_diagnostic_bookings
  FOR EACH ROW EXECUTE FUNCTION public.web_touch_updated_at();

DROP TRIGGER IF EXISTS trg_web_assessments_updated_at ON public.assessments;
CREATE TRIGGER trg_web_assessments_updated_at
  BEFORE UPDATE ON public.assessments
  FOR EACH ROW EXECUTE FUNCTION public.web_touch_updated_at();

-- ============================================================================
-- 3. Row-Level Security & Least-Privilege Grants
-- ============================================================================
ALTER TABLE public.web_client_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_diagnostic_bookings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.web_client_assignments FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.web_client_assignments TO authenticated;
GRANT ALL ON TABLE public.web_client_assignments TO service_role;

REVOKE ALL ON TABLE public.web_diagnostic_bookings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.web_diagnostic_bookings TO authenticated;
GRANT ALL ON TABLE public.web_diagnostic_bookings TO service_role;

-- Authenticated self-read on quiz tables (writes remain strictly server/service_role)
GRANT SELECT ON TABLE public.assessments, public.answers, public.scores TO authenticated;
GRANT SELECT ON TABLE public.leads, public.events TO authenticated;

-- Drop existing web policies if re-run
DROP POLICY IF EXISTS web_client_assignments_select ON public.web_client_assignments;
DROP POLICY IF EXISTS web_client_assignments_insert_admin ON public.web_client_assignments;
DROP POLICY IF EXISTS web_client_assignments_update_admin ON public.web_client_assignments;
DROP POLICY IF EXISTS web_client_assignments_delete_admin ON public.web_client_assignments;

DROP POLICY IF EXISTS web_diagnostic_bookings_select ON public.web_diagnostic_bookings;
DROP POLICY IF EXISTS web_diagnostic_bookings_insert_admin ON public.web_diagnostic_bookings;
DROP POLICY IF EXISTS web_diagnostic_bookings_update_admin ON public.web_diagnostic_bookings;
DROP POLICY IF EXISTS web_diagnostic_bookings_delete_admin ON public.web_diagnostic_bookings;

DROP POLICY IF EXISTS web_assessments_select_own ON public.assessments;
DROP POLICY IF EXISTS web_answers_select_own ON public.answers;
DROP POLICY IF EXISTS web_scores_select_own ON public.scores;
DROP POLICY IF EXISTS web_leads_select_admin ON public.leads;
DROP POLICY IF EXISTS web_events_select_admin ON public.events;
DROP POLICY IF EXISTS "Admin read all translations" ON public.question_translations;

-- web_client_assignments: user reads strictly own linked row; only platform admins write
CREATE POLICY web_client_assignments_select ON public.web_client_assignments
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_platform_admin())
  );

-- Safe unforgeable lookup for pre-assigned clients (checks auth.users.email_confirmed_at,
-- never user-editable user_metadata)
CREATE OR REPLACE FUNCTION public.web_get_my_assignment()
RETURNS JSONB
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT pg_catalog.to_jsonb(c)
  FROM (
    SELECT
      w.id,
      w.status,
      w.package_code,
      w.reference_code,
      w.assigned_consultant,
      w.started_at,
      w.ended_at
    FROM public.web_client_assignments w
    WHERE auth.uid() IS NOT NULL
      AND (
        w.user_id = auth.uid()
        OR (
          w.user_id IS NULL
          AND w.email IS NOT NULL
          AND EXISTS (
            SELECT 1
            FROM auth.users u
            WHERE u.id = auth.uid()
              AND u.email_confirmed_at IS NOT NULL
              AND pg_catalog.lower(u.email) = pg_catalog.lower(w.email)
          )
        )
      )
    ORDER BY w.updated_at DESC
    LIMIT 1
  ) c;
$$;

REVOKE ALL ON FUNCTION public.web_get_my_assignment() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.web_get_my_assignment() TO authenticated, service_role;

CREATE POLICY web_client_assignments_insert_admin ON public.web_client_assignments
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_platform_admin()));

CREATE POLICY web_client_assignments_update_admin ON public.web_client_assignments
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_platform_admin()))
  WITH CHECK ((SELECT public.is_platform_admin()));

CREATE POLICY web_client_assignments_delete_admin ON public.web_client_assignments
  FOR DELETE TO authenticated
  USING ((SELECT public.is_platform_admin()));

-- web_diagnostic_bookings: user reads own bookings; only platform admins write via client
CREATE POLICY web_diagnostic_bookings_select ON public.web_diagnostic_bookings
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_platform_admin())
  );

CREATE POLICY web_diagnostic_bookings_insert_admin ON public.web_diagnostic_bookings
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_platform_admin()));

CREATE POLICY web_diagnostic_bookings_update_admin ON public.web_diagnostic_bookings
  FOR UPDATE TO authenticated
  USING ((SELECT public.is_platform_admin()))
  WITH CHECK ((SELECT public.is_platform_admin()));

CREATE POLICY web_diagnostic_bookings_delete_admin ON public.web_diagnostic_bookings
  FOR DELETE TO authenticated
  USING ((SELECT public.is_platform_admin()));

-- assessments / answers / scores: user reads only own linked diagnostics; platform admin reads all
CREATE POLICY web_assessments_select_own ON public.assessments
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_platform_admin())
  );

CREATE POLICY web_answers_select_own ON public.answers
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.assessments a
      WHERE a.id = answers.assessment_id
        AND a.user_id = (SELECT auth.uid())
    )
    OR (SELECT public.is_platform_admin())
  );

CREATE POLICY web_scores_select_own ON public.scores
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.assessments a
      WHERE a.id = scores.assessment_id
        AND a.user_id = (SELECT auth.uid())
    )
    OR (SELECT public.is_platform_admin())
  );

-- leads & events: PII / funnel telemetry locked to platform admins and service_role only
CREATE POLICY web_leads_select_admin ON public.leads
  FOR SELECT TO authenticated
  USING ((SELECT public.is_platform_admin()));

CREATE POLICY web_events_select_admin ON public.events
  FOR SELECT TO authenticated
  USING ((SELECT public.is_platform_admin()));

-- Allow platform admins to review unapproved quiz translations
CREATE POLICY "Admin read all translations" ON public.question_translations
  FOR SELECT TO authenticated
  USING ((SELECT public.is_platform_admin()));

-- ============================================================================
-- 4. Single-Roundtrip Read-Only Profile RPC (SECURITY INVOKER — honors all RLS)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.get_my_web_profile()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_email TEXT;
  v_account_id UUID;
  v_account JSONB := NULL;
  v_staff JSONB := NULL;
  v_auth_context JSONB := NULL;
  v_subscription JSONB := NULL;
  v_usage JSONB := NULL;
  v_preferences JSONB := NULL;
  v_onboarding JSONB := NULL;
  v_assignment JSONB := NULL;
  v_category TEXT := NULL;
  v_assessments_count INTEGER := 0;
  v_latest_score JSONB := NULL;
  v_bookings_count INTEGER := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  v_email := NULLIF(lower(COALESCE(auth.jwt() ->> 'email', '')), '');

  -- Resolve management-app account via existing helper
  BEGIN
    v_account_id := public.get_auth_account_id();
  EXCEPTION WHEN OTHERS THEN
    v_account_id := NULL;
  END;

  -- Check owned account row
  SELECT to_jsonb(a) INTO v_account
  FROM (
    SELECT id, full_name, email, phone_number, is_active, avatar_id, created_at
    FROM public.accounts
    WHERE id = v_uid AND deleted_at IS NULL
    LIMIT 1
  ) a;

  IF v_account_id IS NULL AND v_account IS NOT NULL THEN
    v_account_id := (v_account ->> 'id')::uuid;
  END IF;

  -- Check active staff row (in case user is a team member rather than owner)
  SELECT to_jsonb(s) INTO v_staff
  FROM (
    SELECT id, account_id, business_id, branch_id, full_name, email, role, role_key, is_active, status
    FROM public.staff
    WHERE auth_user_id = v_uid AND deleted_at IS NULL
    ORDER BY is_active DESC, created_at DESC
    LIMIT 1
  ) s;

  IF v_account_id IS NULL AND v_staff IS NOT NULL THEN
    v_account_id := (v_staff ->> 'account_id')::uuid;
  END IF;

  -- Existing resolve_auth_context RPC (non-fatal)
  BEGIN
    v_auth_context := public.resolve_auth_context(NULL::uuid);
  EXCEPTION WHEN OTHERS THEN
    v_auth_context := NULL;
  END;

  -- Optional onboarding / preferences context
  SELECT to_jsonb(o) INTO v_onboarding
  FROM (
    SELECT business_name, selected_category, plan_tier, billing_cycle, is_trial, completed_at
    FROM public.onboarding_responses
    WHERE user_id = v_uid
    ORDER BY created_at DESC
    LIMIT 1
  ) o;

  v_category := NULLIF(v_onboarding ->> 'selected_category', '');

  SELECT to_jsonb(p) INTO v_preferences
  FROM (
    SELECT language, language_mode, theme_mode
    FROM public.user_preferences
    WHERE user_id = v_uid
    LIMIT 1
  ) p;

  -- Authoritative subscription & usage from existing management-app RPCs
  IF v_account_id IS NOT NULL THEN
    BEGIN
      v_subscription := public.get_effective_subscription(v_account_id, v_category);
    EXCEPTION WHEN OTHERS THEN
      v_subscription := NULL;
    END;

    BEGIN
      v_usage := public.count_account_usage(v_account_id);
    EXCEPTION WHEN OTHERS THEN
      v_usage := NULL;
    END;
  END IF;

  -- Atrium consulting client assignment (isolated table, verified email match)
  BEGIN
    v_assignment := public.web_get_my_assignment();
  EXCEPTION WHEN OTHERS THEN
    v_assignment := NULL;
  END;

  -- Linked diagnostics & latest score summary
  SELECT COUNT(*)::integer INTO v_assessments_count
  FROM public.assessments
  WHERE user_id = v_uid;

  SELECT to_jsonb(sc) INTO v_latest_score
  FROM (
    SELECT s.assessment_id, s.stage, s.overall_score, s.band, s.bottleneck_dimension,
           s.leaking_dimensions_count, s.routing_path, s.computed_at
    FROM public.scores s
    JOIN public.assessments a ON a.id = s.assessment_id
    WHERE a.user_id = v_uid
    ORDER BY s.computed_at DESC
    LIMIT 1
  ) sc;

  SELECT COUNT(*)::integer INTO v_bookings_count
  FROM public.web_diagnostic_bookings
  WHERE user_id = v_uid;

  RETURN jsonb_build_object(
    'user_id', v_uid,
    'email', v_email,
    'account_id', v_account_id,
    'account', v_account,
    'staff', v_staff,
    'auth_context', v_auth_context,
    'subscription', v_subscription,
    'usage', v_usage,
    'preferences', v_preferences,
    'onboarding', v_onboarding,
    'client_assignment', v_assignment,
    'diagnostics', jsonb_build_object(
      'assessments_count', v_assessments_count,
      'bookings_count', v_bookings_count,
      'latest_score', v_latest_score
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_web_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_web_profile() TO authenticated, service_role;

-- ============================================================================
-- 5. Performance Optimizations (Missing FK, Partial & Composite Indexes)
-- ============================================================================

-- Remove redundant index duplicated by UNIQUE(session_token) constraint
DROP INDEX IF EXISTS public.idx_assessments_token;

-- Quiz catalog FK & lookup indexes
CREATE INDEX IF NOT EXISTS idx_variant_groups_category
  ON public.variant_groups(category_id);

CREATE INDEX IF NOT EXISTS idx_activities_category_sort
  ON public.activities(category_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_activities_variant_group
  ON public.activities(variant_group_id)
  WHERE variant_group_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_activity_tags_tag
  ON public.activity_tags(tag_id);

CREATE INDEX IF NOT EXISTS idx_questions_category_stage
  ON public.questions(category_id, default_stage)
  WHERE category_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_questions_variant_group
  ON public.questions(variant_group_id)
  WHERE variant_group_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_question_translations_approved_lookup
  ON public.question_translations(question_id, lang, is_solo)
  WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS idx_options_question_solo
  ON public.options(question_id, is_solo);

-- Assessments, answers, scores, events indexes
CREATE INDEX IF NOT EXISTS idx_assessments_user_updated
  ON public.assessments(user_id, updated_at DESC)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_account_updated
  ON public.assessments(account_id, updated_at DESC)
  WHERE account_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_category
  ON public.assessments(category_id)
  WHERE category_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_activity
  ON public.assessments(activity_id)
  WHERE activity_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_assessments_status_updated
  ON public.assessments(status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_answers_question
  ON public.answers(question_id);

CREATE INDEX IF NOT EXISTS idx_answers_option
  ON public.answers(option_id)
  WHERE option_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_scores_bottleneck
  ON public.scores(bottleneck_dimension);

CREATE INDEX IF NOT EXISTS idx_scores_assessment_computed
  ON public.scores(assessment_id, computed_at DESC);

CREATE INDEX IF NOT EXISTS idx_events_assessment_created
  ON public.events(assessment_id, created_at DESC)
  WHERE assessment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_events_question
  ON public.events(question_id)
  WHERE question_id IS NOT NULL;

-- Website-only table indexes
CREATE INDEX IF NOT EXISTS idx_web_client_assignments_user
  ON public.web_client_assignments(user_id)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_web_client_assignments_account
  ON public.web_client_assignments(account_id)
  WHERE account_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_web_client_assignments_email_lower
  ON public.web_client_assignments(lower(email))
  WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_web_client_assignments_status
  ON public.web_client_assignments(status);

CREATE INDEX IF NOT EXISTS idx_web_diagnostic_bookings_user_created
  ON public.web_diagnostic_bookings(user_id, created_at DESC)
  WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_web_diagnostic_bookings_account
  ON public.web_diagnostic_bookings(account_id)
  WHERE account_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_web_diagnostic_bookings_status_created
  ON public.web_diagnostic_bookings(status, created_at DESC);

COMMIT;

-- Refresh planner statistics for all website & quiz tables (outside transaction block)
ANALYZE public.dimensions;
ANALYZE public.categories;
ANALYZE public.variant_groups;
ANALYZE public.tags;
ANALYZE public.activities;
ANALYZE public.activity_tags;
ANALYZE public.questions;
ANALYZE public.question_translations;
ANALYZE public.options;
ANALYZE public.quiz_settings;
ANALYZE public.assessments;
ANALYZE public.answers;
ANALYZE public.scores;
ANALYZE public.leads;
ANALYZE public.events;
ANALYZE public.web_client_assignments;
ANALYZE public.web_diagnostic_bookings;
