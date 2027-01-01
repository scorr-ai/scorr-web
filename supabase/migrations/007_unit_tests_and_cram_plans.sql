-- Unit test attempts & Cram plans tables (idempotent with CHECK constraints & RLS)
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.unit_test_attempts (
  id              uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  unit_id         uuid REFERENCES public.units(id) ON DELETE CASCADE NOT NULL,
  score_pct       int NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  correct_count   int NOT NULL CHECK (correct_count >= 0),
  total_count     int NOT NULL CHECK (total_count >= 0),
  passed          boolean NOT NULL DEFAULT false,
  xp_awarded      int NOT NULL DEFAULT 0 CHECK (xp_awarded BETWEEN 0 AND 50),
  elapsed_seconds int NOT NULL DEFAULT 0 CHECK (elapsed_seconds >= 0),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS unit_test_attempts_user_unit_idx
  ON public.unit_test_attempts (user_id, unit_id, created_at DESC);

ALTER TABLE public.unit_test_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own unit test attempts" ON public.unit_test_attempts;
DROP POLICY IF EXISTS "Users read own unit test attempts" ON public.unit_test_attempts;
DROP POLICY IF EXISTS "Users insert own unit test attempts" ON public.unit_test_attempts;

CREATE POLICY "Users read own unit test attempts"
  ON public.unit_test_attempts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own unit test attempts"
  ON public.unit_test_attempts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.cram_plans (
  id           uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id      uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  subject_slug text NOT NULL CHECK (char_length(subject_slug) > 0),
  unit_id      uuid REFERENCES public.units(id) ON DELETE CASCADE NOT NULL,
  unit_title   text NOT NULL CHECK (char_length(unit_title) > 0),
  test_date    date NOT NULL,
  plan_json    jsonb NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, subject_slug)
);

CREATE INDEX IF NOT EXISTS cram_plans_user_subject_idx
  ON public.cram_plans (user_id, subject_slug);

ALTER TABLE public.cram_plans ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own cram plans" ON public.cram_plans;

CREATE POLICY "Users manage own cram plans"
  ON public.cram_plans FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
