-- Phase 2.4 Integrity Hardening:
-- 1. ALTER-guarded CHECK constraints on existing tables
-- 2. SELECT-only RLS on cram_plans & unit_test_attempts (writes via SECURITY DEFINER RPCs)
-- 3. Idempotent RLS policies on progress & daily_activity
-- 4. cram_day_completions ledger & unit_test_sessions binding tables
-- 5. Atomic SECURITY DEFINER RPCs for cram & unit-test writes

-- ─── 1. ALTER-guarded CHECK constraints ───────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unit_test_attempts_score_pct_check'
  ) THEN
    ALTER TABLE public.unit_test_attempts
      ADD CONSTRAINT unit_test_attempts_score_pct_check CHECK (score_pct BETWEEN 0 AND 100);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unit_test_attempts_counts_check'
  ) THEN
    ALTER TABLE public.unit_test_attempts
      ADD CONSTRAINT unit_test_attempts_counts_check CHECK (correct_count >= 0 AND total_count >= 0 AND correct_count <= total_count);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'unit_test_attempts_xp_check'
  ) THEN
    ALTER TABLE public.unit_test_attempts
      ADD CONSTRAINT unit_test_attempts_xp_check CHECK (xp_awarded BETWEEN 0 AND 50);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'cram_plans_slug_title_check'
  ) THEN
    ALTER TABLE public.cram_plans
      ADD CONSTRAINT cram_plans_slug_title_check CHECK (char_length(subject_slug) > 0 AND char_length(unit_title) > 0);
  END IF;
END $$;

-- ─── 2. Tighten RLS: SELECT-only for users on cram_plans & unit_test_attempts ─
ALTER TABLE public.unit_test_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own unit test attempts" ON public.unit_test_attempts;
DROP POLICY IF EXISTS "Users read own unit test attempts" ON public.unit_test_attempts;
DROP POLICY IF EXISTS "Users insert own unit test attempts" ON public.unit_test_attempts;

CREATE POLICY "Users read own unit test attempts"
  ON public.unit_test_attempts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

ALTER TABLE public.cram_plans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own cram plans" ON public.cram_plans;
DROP POLICY IF EXISTS "Users read own cram plans" ON public.cram_plans;

CREATE POLICY "Users read own cram plans"
  ON public.cram_plans FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ─── 3. Ship & verify RLS on progress & daily_activity ────────────────────────
ALTER TABLE public.progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own progress" ON public.progress;
DROP POLICY IF EXISTS "Users read own progress" ON public.progress;
DROP POLICY IF EXISTS "Users insert own progress" ON public.progress;
DROP POLICY IF EXISTS "Users update own progress" ON public.progress;

CREATE POLICY "Users manage own progress"
  ON public.progress FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.daily_activity ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own daily activity" ON public.daily_activity;
DROP POLICY IF EXISTS "Users can insert own daily activity" ON public.daily_activity;
DROP POLICY IF EXISTS "Users can update own daily activity" ON public.daily_activity;

CREATE POLICY "Users can read own daily activity"
  ON public.daily_activity FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own daily activity"
  ON public.daily_activity FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own daily activity"
  ON public.daily_activity FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ─── 4. Cram completion ledger & Unit Test served-session binding ────────────
CREATE TABLE IF NOT EXISTS public.cram_day_completions (
  id             uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id        uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_slug   text NOT NULL,
  completed_date date NOT NULL,
  xp_awarded     int NOT NULL DEFAULT 0 CHECK (xp_awarded BETWEEN 0 AND 25),
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, subject_slug, completed_date)
);

ALTER TABLE public.cram_day_completions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own cram completions" ON public.cram_day_completions;
CREATE POLICY "Users read own cram completions"
  ON public.cram_day_completions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.unit_test_sessions (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  unit_id      uuid REFERENCES public.units(id) ON DELETE CASCADE NOT NULL,
  attempt_seed int NOT NULL CHECK (attempt_seed >= 1),
  mcq_ids      jsonb NOT NULL,
  frq_id       uuid,
  expires_at   timestamptz NOT NULL,
  used_at      timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS unit_test_sessions_active_idx
  ON public.unit_test_sessions (user_id, unit_id, created_at DESC);

ALTER TABLE public.unit_test_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users read own unit test sessions" ON public.unit_test_sessions;
CREATE POLICY "Users read own unit test sessions"
  ON public.unit_test_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ─── 5. Atomic SECURITY DEFINER RPCs ──────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.scorr_upsert_cram_plan(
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
  v_uid uuid := auth.uid();
  v_completed_dates text[];
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.profiles (id) VALUES (v_uid) ON CONFLICT (id) DO NOTHING;

  SELECT COALESCE(array_agg(completed_date::text), ARRAY[]::text[])
    INTO v_completed_dates
    FROM public.cram_day_completions
   WHERE user_id = v_uid AND subject_slug = p_subject_slug;

  FOR v_day IN SELECT * FROM jsonb_array_elements(p_plan_json->'days')
  LOOP
    IF (v_day->>'dateIso') = ANY(v_completed_dates) THEN
      v_day := jsonb_set(v_day, '{completed}', 'true'::jsonb);
    END IF;
    v_days := v_days || jsonb_build_array(v_day);
  END LOOP;

  p_plan_json := jsonb_set(p_plan_json, '{days}', v_days);

  INSERT INTO public.cram_plans (user_id, subject_slug, unit_id, unit_title, test_date, plan_json, updated_at)
  VALUES (v_uid, p_subject_slug, p_unit_id, p_unit_title, p_test_date, p_plan_json, now())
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
  p_subject_slug text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  DELETE FROM public.cram_plans
   WHERE user_id = v_uid AND subject_slug = p_subject_slug;
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_complete_cram_day(
  p_subject_slug    text,
  p_unit_id         uuid,
  p_day_index       int,
  p_today_iso       date,
  p_xp              int,
  p_first_lesson_id uuid
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_plan_row public.cram_plans%ROWTYPE;
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_found boolean := false;
  v_xp_awarded int := 0;
  v_inserted_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_plan_row
    FROM public.cram_plans
   WHERE user_id = v_uid AND subject_slug = p_subject_slug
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

  -- Ledger enforces at most 1 XP award per calendar date per subject (survives delete+recreate)
  INSERT INTO public.cram_day_completions (user_id, subject_slug, completed_date, xp_awarded)
  VALUES (v_uid, p_subject_slug, p_today_iso, GREATEST(0, LEAST(25, p_xp)))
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

  IF v_xp_awarded > 0 AND p_first_lesson_id IS NOT NULL THEN
    INSERT INTO public.progress (user_id, lesson_id, completed, score, attempts, xp_earned, last_seen)
    VALUES (v_uid, p_first_lesson_id, false, 0, 0, v_xp_awarded, now())
    ON CONFLICT (user_id, lesson_id)
    DO UPDATE SET
      xp_earned = COALESCE(public.progress.xp_earned, 0) + v_xp_awarded,
      last_seen = now();
  END IF;

  INSERT INTO public.daily_activity (user_id, activity_date, missions_completed, xp_earned, updated_at)
  VALUES (v_uid, p_today_iso, 1, v_xp_awarded, now())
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
  v_uid uuid := auth.uid();
  v_session_id uuid;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO public.profiles (id) VALUES (v_uid) ON CONFLICT (id) DO NOTHING;

  -- Reuse active unused session if one exists for this attempt_seed
  SELECT id INTO v_session_id
    FROM public.unit_test_sessions
   WHERE user_id = v_uid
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
  VALUES (v_uid, p_unit_id, p_attempt_seed, p_mcq_ids, p_frq_id, now() + interval '2 hours')
  RETURNING id INTO v_session_id;

  RETURN v_session_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.scorr_finalize_unit_test(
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
  v_uid uuid := auth.uid();
  v_sess public.unit_test_sessions%ROWTYPE;
  v_upd jsonb;
  v_cram public.cram_plans%ROWTYPE;
  v_days jsonb := '[]'::jsonb;
  v_day jsonb;
  v_has_due_final boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT * INTO v_sess
    FROM public.unit_test_sessions
   WHERE id = p_session_id AND user_id = v_uid AND unit_id = p_unit_id
   FOR UPDATE;

  IF NOT FOUND OR v_sess.used_at IS NOT NULL OR v_sess.expires_at <= now() THEN
    RAISE EXCEPTION 'Unit test session is invalid, expired, or already submitted';
  END IF;

  UPDATE public.unit_test_sessions SET used_at = now() WHERE id = v_sess.id;

  INSERT INTO public.unit_test_attempts (
    user_id, unit_id, score_pct, correct_count, total_count, passed, xp_awarded, elapsed_seconds
  ) VALUES (
    v_uid, p_unit_id, p_score_pct, p_correct_count, p_total_count, p_passed, p_xp_awarded, p_elapsed_seconds
  );

  FOR v_upd IN SELECT * FROM jsonb_array_elements(p_lesson_updates)
  LOOP
    INSERT INTO public.progress (
      user_id, lesson_id, completed, score, attempts, xp_earned, weak_concepts, last_seen
    ) VALUES (
      v_uid,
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
    VALUES (v_uid, p_today_iso, CASE WHEN p_passed THEN 1 ELSE 0 END, p_xp_awarded, now())
    ON CONFLICT (user_id, activity_date)
    DO UPDATE SET
      missions_completed = public.daily_activity.missions_completed + CASE WHEN p_passed THEN 1 ELSE 0 END,
      xp_earned = public.daily_activity.xp_earned + p_xp_awarded,
      updated_at = now();
  END IF;

  SELECT * INTO v_cram
    FROM public.cram_plans
   WHERE user_id = v_uid AND subject_slug = p_subject_slug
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
