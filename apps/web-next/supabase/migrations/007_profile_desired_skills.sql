-- ============================================================================
-- LATVIEW DATABASE MIGRATION 007 - Profile Desired Skills
-- ============================================================================

alter table public.profiles
  add column if not exists desired_skills jsonb default '[]'::jsonb;

comment on column public.profiles.desired_skills is 'Array of skills the user wants to learn as JSON array of strings';
