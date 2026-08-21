-- Backfill saved job listings from historical interview setup rows.
-- This preserves old "Lowongan Tersimpan" entries after the setup page
-- stops using the interviews table as its saved-job source.

INSERT INTO public.job_listings (
  user_id,
  external_id,
  title,
  company,
  description,
  source,
  match_breakdown,
  is_saved,
  created_at
)
SELECT DISTINCT ON (
  i.user_id,
  lower(i.job_title),
  lower(coalesce(i.company_name, ''))
)
  i.user_id,
  'interview-setup:' || i.id::text,
  i.job_title,
  nullif(i.company_name, ''),
  i.job_description,
  'interview_setup_migrated',
  jsonb_build_object(
    'industry', i.industry,
    'setupInterviewId', i.id
  ),
  true,
  i.created_at
FROM public.interviews i
WHERE NOT EXISTS (
  SELECT 1
  FROM public.job_listings jl
  WHERE jl.user_id = i.user_id
    AND lower(jl.title) = lower(i.job_title)
    AND lower(coalesce(jl.company, '')) = lower(coalesce(i.company_name, ''))
)
ORDER BY
  i.user_id,
  lower(i.job_title),
  lower(coalesce(i.company_name, '')),
  i.created_at DESC;
