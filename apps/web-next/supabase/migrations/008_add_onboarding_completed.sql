-- ============================================================================
-- LATVIEW DATABASE MIGRATION 008 - Add Onboarding Completed Flag
-- ============================================================================

alter table public.profiles
  add column if not exists onboarding_completed boolean default false not null;

comment on column public.profiles.onboarding_completed is 'Whether the user has completed the initial onboarding flow';
