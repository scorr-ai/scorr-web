-- Run these 3 queries in Supabase SQL Editor after 008, 009, 010, and seed SQL,
-- and paste the results back to verify RLS + table/column privileges.

-- 1. RLS enabled status across all public tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- 2. All RLS policies on public tables
SELECT tablename, policyname, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- 3. Table-level & column-level grants for anon and authenticated
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

SELECT table_name, column_name, grantee, privilege_type
FROM information_schema.column_privileges
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
  AND table_name IN ('problems', 'past_exam_questions', 'support_requests')
ORDER BY table_name, grantee, column_name;
