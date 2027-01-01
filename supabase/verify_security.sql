-- Run these queries in Supabase SQL Editor after 008, 009, 010, and 011,
-- and paste the results back to verify RLS, table/column grants, RPC EXECUTE,
-- default privileges, and views.

-- 1. RLS enabled status across all public tables
-- Expected: rowsecurity = true on every table in public.
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. All RLS policies on public tables
-- Expected:
--   - progress, daily_activity, cram_plans, cram_day_completions,
--     cram_problem_uses, unit_test_attempts, unit_test_sessions,
--     past_exam_attempts, profiles, ai_usage: SELECT-only for authenticated (auth.uid() = user_id/id).
--   - subjects, units, lessons: SELECT-only for anon, authenticated.
--   - problems, past_exam_questions: SELECT-only for authenticated.
SELECT tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. Table-level grants for PUBLIC, anon, and authenticated
-- Expected:
--   - NO table-level SELECT on problems or past_exam_questions for PUBLIC, anon, authenticated.
--   - NO INSERT/UPDATE/DELETE on progress, daily_activity, cram_*, unit_test_*, profiles, ai_usage, problems, past_exam_questions, subjects, units, lessons.
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

-- 4. Column-level privileges for PUBLIC, anon, and authenticated
-- Expected:
--   - problems (authenticated): id, lesson_id, question, options, difficulty, concept, hints, created_at (NO correct_index, explanation, mistake_type).
--   - past_exam_questions (authenticated): id, lesson_id, year, exam_type, question_ref, points, difficulty, question_text, diagram_url, created_at (NO rubric).
--   - support_requests (authenticated): NO admin_notes.
SELECT table_name, column_name, grantee, privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
  AND table_name IN ('problems', 'past_exam_questions', 'support_requests')
ORDER BY table_name, grantee, column_name;

-- 5. RPC EXECUTE privileges on scorr_* functions
-- Expected: ONLY service_role (and postgres owner) has EXECUTE; zero rows for PUBLIC/anon/authenticated.
SELECT routine_name, grantee, privilege_type
FROM information_schema.role_routine_grants
WHERE routine_schema = 'public'
  AND routine_name LIKE 'scorr\_%'
ORDER BY routine_name, grantee;

-- 6. Default privileges in public schema
SELECT pg_get_userbyid(defaclrole) AS owner,
       defaclobjtype AS obj_type,
       defaclacl AS acl
FROM pg_default_acl
WHERE defaclnamespace = 'public'::regnamespace;

-- 7. Views in public schema (ensure no security-definer view leaks hidden columns)
-- Expected: 0 rows (or no views exposing problems/past_exam_questions/user tables).
SELECT viewname, viewowner
FROM pg_views
WHERE schemaname = 'public'
ORDER BY viewname;
