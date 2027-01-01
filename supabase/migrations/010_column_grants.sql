-- Migration 010: Table-level revoke + column-level SELECT grants and RLS lockdown
-- Fixes Postgres/PostgREST behavior where REVOKE SELECT (col) does NOT override
-- an existing table-level GRANT SELECT on anon/authenticated.

-- ─── 0. Pre-check: ensure 006 columns exist on public.problems ────────────────
DO $do$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'problems' AND column_name = 'hints'
  ) OR NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'problems' AND column_name = 'mistake_type'
  ) THEN
    RAISE EXCEPTION 'Run 006_problem_hints_and_mistakes.sql before 010_column_grants.sql (missing hints or mistake_type on public.problems)';
  END IF;
END $do$;

-- ─── 1. problems: revoke table SELECT, grant only safe columns to authenticated ─
-- NOTE: correct_index, explanation, hints, and mistake_type are intentionally excluded
-- so answers, explanations, hints, and trap labels are never readable pre-answer/hint-request.
REVOKE ALL ON TABLE public.problems FROM anon, authenticated;
GRANT SELECT (
  id,
  lesson_id,
  question,
  options,
  difficulty,
  concept,
  created_at
) ON TABLE public.problems TO authenticated;

-- ─── 2. past_exam_questions: revoke table SELECT, grant only safe columns ────
REVOKE ALL ON TABLE public.past_exam_questions FROM anon, authenticated;
GRANT SELECT (
  id,
  lesson_id,
  year,
  exam_type,
  question_ref,
  points,
  difficulty,
  question_text,
  diagram_url,
  created_at
) ON TABLE public.past_exam_questions TO authenticated;

-- ─── 3. Lock down profiles, ai_usage, login_events, support_requests ─────────
DO $do$
DECLARE
  pol record;
BEGIN
  -- profiles: SELECT-only for own row (prevent client-side plan/stripe tampering)
  IF to_regclass('public.profiles') IS NOT NULL THEN
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    FOR pol IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'profiles'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.profiles', pol.policyname);
    END LOOP;
    CREATE POLICY "Users read own profile"
      ON public.profiles FOR SELECT
      TO authenticated
      USING (auth.uid() = id);
    REVOKE INSERT, UPDATE, DELETE ON TABLE public.profiles FROM anon, authenticated;
  END IF;

  -- ai_usage: SELECT-only for own row (server writes via service_role)
  IF to_regclass('public.ai_usage') IS NOT NULL THEN
    ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
    FOR pol IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'ai_usage'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.ai_usage', pol.policyname);
    END LOOP;
    CREATE POLICY "Users read own ai_usage"
      ON public.ai_usage FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
    REVOKE INSERT, UPDATE, DELETE ON TABLE public.ai_usage FROM anon, authenticated;
  END IF;

  -- login_events: authenticated users can insert/read only their own rows
  IF to_regclass('public.login_events') IS NOT NULL THEN
    ALTER TABLE public.login_events ENABLE ROW LEVEL SECURITY;
    FOR pol IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'login_events'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.login_events', pol.policyname);
    END LOOP;
    CREATE POLICY "Users insert own login_events"
      ON public.login_events FOR INSERT
      TO authenticated
      WITH CHECK (auth.uid() = user_id);
    CREATE POLICY "Users read own login_events"
      ON public.login_events FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
    REVOKE ALL ON TABLE public.login_events FROM anon;
  END IF;

  -- support_requests: insert allowed, read own only, admin_notes hidden from client
  IF to_regclass('public.support_requests') IS NOT NULL THEN
    ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;
    FOR pol IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'support_requests'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.support_requests', pol.policyname);
    END LOOP;
    CREATE POLICY "Anyone can submit support_requests"
      ON public.support_requests FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        (user_id IS NULL OR auth.uid() = user_id)
        AND status = 'open'
        AND admin_notes IS NULL
      );
    CREATE POLICY "Users read own support_requests"
      ON public.support_requests FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
    REVOKE SELECT ON TABLE public.support_requests FROM anon, authenticated;
    GRANT SELECT (id, user_id, email, subject, message, status, created_at, updated_at)
      ON TABLE public.support_requests TO authenticated;
  END IF;
END $do$;

-- ─── 4. Catalog tables: RLS enabled, read-only, no client writes ─────────────
DO $do$
DECLARE
  pol record;
  tbl text;
  public_catalog_tables text[] := ARRAY['subjects', 'units'];
BEGIN
  FOREACH tbl IN ARRAY public_catalog_tables
  LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      FOR pol IN
        SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO anon, authenticated USING (true)',
        'Public read ' || tbl,
        tbl
      );
      EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON TABLE public.%I FROM anon, authenticated', tbl);
    END IF;
  END LOOP;

  -- lessons: hide lesson content from anon; authenticated users only
  IF to_regclass('public.lessons') IS NOT NULL THEN
    ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
    FOR pol IN
      SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'lessons'
    LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.lessons', pol.policyname);
    END LOOP;
    CREATE POLICY "Authenticated read lessons"
      ON public.lessons FOR SELECT
      TO authenticated
      USING (true);
    REVOKE ALL ON TABLE public.lessons FROM anon;
    REVOKE INSERT, UPDATE, DELETE ON TABLE public.lessons FROM authenticated;
  END IF;
END $do$;

-- problems & past_exam_questions RLS: authenticated SELECT only (columns restricted above)
DO $do$
DECLARE
  pol record;
BEGIN
  ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
  FOR pol IN
    SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'problems'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.problems', pol.policyname);
  END LOOP;
  CREATE POLICY "Authenticated read safe problems"
    ON public.problems FOR SELECT
    TO authenticated
    USING (true);

  ALTER TABLE public.past_exam_questions ENABLE ROW LEVEL SECURITY;
  FOR pol IN
    SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = 'past_exam_questions'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.past_exam_questions', pol.policyname);
  END LOOP;
  CREATE POLICY "Authenticated read safe past_exam_questions"
    ON public.past_exam_questions FOR SELECT
    TO authenticated
    USING (true);
END $do$;
