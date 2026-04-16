-- ============================================================================
-- LATVIEW DATABASE MIGRATION 002 — Profile Extra Fields
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================================

-- Add extra profile fields used by the onboarding and profile pages
alter table public.profiles
  add column if not exists experience_level text default 'junior',
  add column if not exists education text,
  add column if not exists career_targets text,
  add column if not exists skills jsonb default '[]'::jsonb;

comment on column public.profiles.experience_level is 'User experience level: intern, junior, mid, senior, lead, manager, director';
comment on column public.profiles.education is 'User education background (free text)';
comment on column public.profiles.career_targets is 'User career targets/goals (free text)';
comment on column public.profiles.skills is 'Array of user skills as JSON array of strings';
