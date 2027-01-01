-- Phase 2.5 Service-Role & RLS Lockdown:
-- 1. Drop ALL existing policies on user-owned tables dynamically via pg_policies,
--    then recreate SELECT-only policies for authenticated users.
-- 2. Revoke column-level SELECT on problems.correct_index and past_exam_questions.rubric
--    from anon & authenticated (server reads them via SUPABASE_SERVICE_ROLE_KEY).
-- 3. Replace all 5 scorr_* RPCs to accept p_user_id (called by service_role only),
--    REVOKE EXECUTE from PUBLIC, anon, authenticated, and GRANT to service_role only.

-- ─── 1. Dynamic policy cleanup -> SELECT-only for authenticated ───────────────
DO $$
DECLARE
  pol record;
  target_tables text[] := ARRAY[
    'cram_plans',
    'unit_test_attempts',
    'cram_day_completions',
    'unit_test_sessions',
    'progress',
    'daily_activity',
    'past_exam_attempts'
  ];
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY target_tables
  LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
      FOR pol IN
        SELECT policyname
          FROM pg_policies
         WHERE schemaname = 'public' AND tablename = tbl
      LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, tbl);
      END LOOP;

      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (auth.uid() = user_id)',
        'Users read own ' || tbl,
        tbl
      );
    END IF;
  END LOOP;
END $$;

-- ─── 2. Column-level privilege lockdown (answers & rubrics server-only) ───────
REVOKE SELECT (correct_index) ON public.problems FROM anon, authenticated;
REVOKE SELECT (rubric) ON public.past_exam_questions FROM anon, authenticated;

-- ─── 3. Track cram problem usage so a problem cannot be reused across days ───
CREATE TABLE IF NOT EXISTS public.cram_problem_uses (
  user_id      uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_slug text NOT NULL,
  problem_id   uuid REFERENCES public.problems(id) ON DELETE CASCADE NOT NULL,
  used_date    date NOT NULL,
  PRIMARY KEY (user_id, subject_slug, problem_id)
);

ALTER TABLE public.cram_problem_uses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own cram_problem_uses" ON public.cram_problem_uses;
CREATE POLICY "Users read own cram_problem_uses"
  ON public.cram_problem_uses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ─── 4. Drop old auth.uid() RPC signatures & create service_role-only RPCs ────
DROP FUNCTION IF EXISTS public.scorr_upsert_cram_plan(text, uuid, text, date, jsonb);
DROP FUNCTION IF EXISTS public.scorr_delete_cram_plan(text);
DROP FUNCTION IF EXISTS public.scorr_complete_cram_day(text, uuid, int, date, int, uuid);
DROP FUNCTION IF EXISTS public.scorr_issue_unit_test_session(uuid, int, jsonb, uuid);
DROP FUNCTION IF EXISTS public.scorr_finalize_unit_test(uuid, uuid, int, int, int, boolean, int, int, date, text, jsonb);

CREATE OR REPLACE FUNCTION public.scorr_upsert_cram_plan(
  p_user_id      uuid,
  p_subject_slug text,
  p_unit_id      uuid,
  p_unit_title   text,
  p_test_date    date,
  p_plan_json    jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_completed_dates text[];
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_id uuid;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;

  INSERT INTO public.profiles (id) VALUES (p_user_id) ON CONFLICT (id) DO NOTHING;

  SELECT COALESCE(array_agg(completed_date::text), ARRAY[]::text[])
    INTO v_completed_dates
    FROM public.cram_day_completions
   WHERE user_id = p_user_id AND subject_slug = p_subject_slug;

  FOR v_day IN SELECT * FROM jsonb_array_elements(p_plan_json->'days')
  LOOP
    IF (v_day->>'dateIso') = ANY(v_completed_dates) THEN
      v_day := jsonb_set(v_day, '{completed}', 'true'::jsonb);
    END IF;
    v_days := v_days || jsonb_build_array(v_day);
  END LOOP;

  p_plan_json := jsonb_set(p_plan_json, '{days}', v_days);

  INSERT INTO public.cram_plans (user_id, subject_slug, unit_id, unit_title, test_date, plan_json, updated_at)
  VALUES (p_user_id, p_subject_slug, p_unit_id, p_unit_title, p_test_date, p_plan_json, now())
  ON CONFLICT (user_id, subject_slug)
  DO UPDATE SET
    unit_id = EXCLUDED.unit_id,
    unit_title = EXCLUDED.unit_title,
    test_date = EXCLUDED.test_date,
    plan_json = EXCLUDED.plan_json,
    updated_at = now()
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('id', v_id, 'plan', p_plan_json);
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_delete_cram_plan(
  p_user_id      uuid,
  p_subject_slug text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;
  DELETE FROM public.cram_plans
   WHERE user_id = p_user_id AND subject_slug = p_subject_slug;
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_complete_cram_day(
  p_user_id         uuid,
  p_subject_slug    text,
  p_unit_id         uuid,
  p_day_index       int,
  p_today_iso       date,
  p_xp              int,
  p_first_lesson_id uuid,
  p_problem_ids     uuid[] DEFAULT '{}',
  p_weak_concepts   text[] DEFAULT '{}'
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plan_row public.cram_plans%ROWTYPE;
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_found boolean := false;
  v_xp_awarded int := 0;
  v_inserted_id uuid;
  v_pid uuid;
  v_existing_weak text[];
  v_merged_weak text[];
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;

  SELECT * INTO v_plan_row
    FROM public.cram_plans
   WHERE user_id = p_user_id AND subject_slug = p_subject_slug
   FOR UPDATE;

  IF NOT FOUND OR v_plan_row.unit_id <> p_unit_id THEN
    RAISE EXCEPTION 'No active cram plan for this unit';
  END IF;

  IF v_plan_row.test_date < p_today_iso THEN
    RAISE EXCEPTION 'Cram plan has expired';
  END IF;

  FOR v_day IN SELECT * FROM jsonb_array_elements(v_plan_row.plan_json->'days')
  LOOP
    IF (v_day->>'dayIndex')::int = p_day_index THEN
      v_found := true;
      IF (v_day->>'kind') = 'unit-test' THEN
        RAISE EXCEPTION 'Final unit-test day can only be completed by submitting the unit test';
      END IF;
      IF (v_day->>'dateIso')::date <> p_today_iso THEN
        RAISE EXCEPTION 'Only today''s scheduled cram day (%) can be completed', (v_day->>'dateIso');
      END IF;
      IF COALESCE((v_day->>'completed')::boolean, false) THEN
        RAISE EXCEPTION 'Cram day already completed';
      END IF;
      v_day := jsonb_set(v_day, '{completed}', 'true'::jsonb);
    END IF;
    v_days := v_days || jsonb_build_array(v_day);
  END LOOP;

  IF NOT v_found THEN
    RAISE EXCEPTION 'Cram day not found';
  END IF;

  -- Record problem uses so the same problem cannot be reused across days as sole proof
  IF array_length(p_problem_ids, 1) IS NOT NULL THEN
    FOREACH v_pid IN ARRAY p_problem_ids
    LOOP
      INSERT INTO public.cram_problem_uses (user_id, subject_slug, problem_id, used_date)
      VALUES (p_user_id, p_subject_slug, v_pid, p_today_iso)
      ON CONFLICT (user_id, subject_slug, problem_id) DO NOTHING;
    END LOOP;
  END IF;

  INSERT INTO public.cram_day_completions (user_id, subject_slug, completed_date, xp_awarded)
  VALUES (p_user_id, p_subject_slug, p_today_iso, GREATEST(0, LEAST(25, p_xp)))
  ON CONFLICT (user_id, subject_slug, completed_date) DO NOTHING
  RETURNING id INTO v_inserted_id;

  IF v_inserted_id IS NOT NULL THEN
    v_xp_awarded := GREATEST(0, LEAST(25, p_xp));
  ELSE
    v_xp_awarded := 0;
  END IF;

  UPDATE public.cram_plans
     SET plan_json = jsonb_set(v_plan_row.plan_json, '{days}', v_days),
         updated_at = now()
   WHERE id = v_plan_row.id;

  IF p_first_lesson_id IS NOT NULL AND (v_xp_awarded > 0 OR array_length(p_weak_concepts, 1) IS NOT NULL) THEN
    SELECT COALESCE(weak_concepts, '{}') INTO v_existing_weak
      FROM public.progress
     WHERE user_id = p_user_id AND lesson_id = p_first_lesson_id;

    SELECT ARRAY(
      SELECT DISTINCT x FROM unnest(COALESCE(v_existing_weak, '{}') || COALESCE(p_weak_concepts, '{}')) AS x
      WHERE btrim(x) <> ''
      LIMIT 20
    ) INTO v_merged_weak;

    INSERT INTO public.progress (user_id, lesson_id, completed, score, attempts, xp_earned, weak_concepts, last_seen)
    VALUES (p_user_id, p_first_lesson_id, false, 0, 0, v_xp_awarded, v_merged_weak, now())
    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET
      xp_earned = COALESCE(public.progress.xp_earned, 0) + v_xp_awarded,
      weak_concepts = v_merged_weak,
      last_seen = now();
  END IF;

  INSERT INTO public.daily_activity (user_id, activity_date, missions_completed, xp_earned, updated_at)
  VALUES (p_user_id, p_today_iso, 1, v_xp_awarded, now())
  ON CONFLICT (user_id, activity_date)
  DO UPDATE SET
    missions_completed = public.daily_activity.missions_completed + 1,
    xp_earned = public.daily_activity.xp_earned + v_xp_awarded,
    updated_at = now();

  RETURN jsonb_build_object(
    'xpPersisted', v_xp_awarded,
    'plan', jsonb_set(v_plan_row.plan_json, '{days}', v_days)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_issue_unit_test_session(
  p_user_id      uuid,
  p_unit_id      uuid,
  p_attempt_seed int,
  p_mcq_ids      jsonb,
  p_frq_id       uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_session_id uuid;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;

  INSERT INTO public.profiles (id) VALUES (p_user_id) ON CONFLICT (id) DO NOTHING;

  SELECT id INTO v_session_id
    FROM public.unit_test_sessions
   WHERE user_id = p_user_id
     AND unit_id = p_unit_id
     AND attempt_seed = p_attempt_seed
     AND used_at IS NULL
     AND expires_at > now()
   ORDER BY created_at DESC
   LIMIT 1;

  IF v_session_id IS NOT NULL THEN
    RETURN v_session_id;
  END IF;

  INSERT INTO public.unit_test_sessions (user_id, unit_id, attempt_seed, mcq_ids, frq_id, expires_at)
  VALUES (p_user_id, p_unit_id, p_attempt_seed, p_mcq_ids, p_frq_id, now() + interval '2 hours')
  RETURNING id INTO v_session_id;

  RETURN v_session_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_finalize_unit_test(
  p_user_id         uuid,
  p_session_id      uuid,
  p_unit_id         uuid,
  p_score_pct       int,
  p_correct_count   int,
  p_total_count     int,
  p_passed          boolean,
  p_xp_awarded      int,
  p_elapsed_seconds int,
  p_today_iso       date,
  p_subject_slug    text,
  p_lesson_updates  jsonb
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sess public.unit_test_sessions%ROWTYPE;
  v_upd jsonb;
  v_cram public.cram_plans%ROWTYPE;
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_has_due_final boolean := false;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;

  SELECT * INTO v_sess
    FROM public.unit_test_sessions
   WHERE id = p_session_id AND user_id = p_user_id AND unit_id = p_unit_id
   FOR UPDATE;

  IF NOT FOUND OR v_sess.used_at IS NOT NULL OR v_sess.expires_at <= now() THEN
    RAISE EXCEPTION 'Unit test session is invalid, expired, or already submitted';
  END IF;

  UPDATE public.unit_test_sessions SET used_at = now() WHERE id = v_sess.id;

  INSERT INTO public.unit_test_attempts (
    user_id, unit_id, score_pct, correct_count, total_count, passed, xp_awarded, elapsed_seconds
  ) VALUES (
    p_user_id, p_unit_id, p_score_pct, p_correct_count, p_total_count, p_passed, p_xp_awarded, p_elapsed_seconds
  );

  FOR v_upd IN SELECT * FROM jsonb_array_elements(p_lesson_updates)
  LOOP
    INSERT INTO public.progress (
      user_id, lesson_id, completed, score, attempts, xp_earned, weak_concepts, last_seen
    ) VALUES (
      p_user_id,
      (v_upd->>'lessonId')::uuid,
      (v_upd->>'completed')::boolean,
      (v_upd->>'score')::int,
      (v_upd->>'attempts')::int,
      (v_upd->>'xpEarned')::int,
      ARRAY(SELECT jsonb_array_elements_text(v_upd->'weakConcepts')),
      now()
    )
    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET
      completed = public.progress.completed OR EXCLUDED.completed,
      score = GREATEST(COALESCE(public.progress.score, 0), EXCLUDED.score),
      attempts = EXCLUDED.attempts,
      xp_earned = GREATEST(COALESCE(public.progress.xp_earned, 0), EXCLUDED.xp_earned),
      weak_concepts = EXCLUDED.weak_concepts,
      last_seen = now();
  END LOOP;

  IF p_xp_awarded > 0 OR p_passed THEN
    INSERT INTO public.daily_activity (user_id, activity_date, missions_completed, xp_earned, updated_at)
    VALUES (p_user_id, p_today_iso, CASE WHEN p_passed THEN 1 ELSE 0 END, p_xp_awarded, now())
    ON CONFLICT (user_id, activity_date)
    DO UPDATE SET
      missions_completed = public.daily_activity.missions_completed + CASE WHEN p_passed THEN 1 ELSE 0 END,
      xp_earned = public.daily_activity.xp_earned + p_xp_awarded,
      updated_at = now();
  END IF;

  SELECT * INTO v_cram
    FROM public.cram_plans
   WHERE user_id = p_user_id AND subject_slug = p_subject_slug
   FOR UPDATE;

  IF FOUND AND v_cram.unit_id = p_unit_id THEN
    FOR v_day IN SELECT * FROM jsonb_array_elements(v_cram.plan_json->'days')
    LOOP
      IF (v_day->>'kind') = 'unit-test' AND (v_day->>'dateIso')::date <= p_today_iso THEN
        v_has_due_final := true;
        v_day := jsonb_set(v_day, '{completed}', 'true'::jsonb);
      END IF;
      v_days := v_days || jsonb_build_array(v_day);
    END LOOP;

    IF v_has_due_final THEN
      UPDATE public.cram_plans
         SET plan_json = jsonb_set(v_cram.plan_json, '{days}', v_days),
             updated_at = now()
       WHERE id = v_cram.id;
    END IF;
  END IF;
END;
$$;

-- ─── 5. REVOKE EXECUTE from PUBLIC/anon/authenticated; GRANT to service_role ──
REVOKE ALL ON FUNCTION public.scorr_upsert_cram_plan(uuid, text, uuid, text, date, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.scorr_delete_cram_plan(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.scorr_complete_cram_day(uuid, text, uuid, int, date, int, uuid, uuid[], text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.scorr_issue_unit_test_session(uuid, uuid, int, jsonb, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.scorr_finalize_unit_test(uuid, uuid, uuid, int, int, int, boolean, int, int, date, text, jsonb) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.scorr_upsert_cram_plan(uuid, text, uuid, text, date, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.scorr_delete_cram_plan(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.scorr_complete_cram_day(uuid, text, uuid, int, date, int, uuid, uuid[], text[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.scorr_issue_unit_test_session(uuid, uuid, int, jsonb, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.scorr_finalize_unit_test(uuid, uuid, uuid, int, int, int, boolean, int, int, date, text, jsonb) TO service_role;
