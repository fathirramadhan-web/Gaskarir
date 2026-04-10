-- ============================================================================
-- LATVIEW DATABASE MIGRATION
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================================

-- ─── 1. PROFILES TABLE ──────────────────────────────────────────────────────

create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  avatar_url text,
  email text,
  preferred_language text default 'id',
  total_sessions integer default 0,
  current_streak integer default 0,
  last_session_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.profiles is 'User profiles synced from Supabase Auth';

-- ─── 2. RESUMES TABLE ───────────────────────────────────────────────────────

create table public.resumes (
  id uuid default gen_random_uuid() not null primary key,
  user_id uuid references public.profiles on delete cascade not null,
  file_name text not null,
  file_url text not null,
  extracted_text text,
  extracted_skills jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.resumes is 'User-uploaded CV/resume files with AI-extracted data';

-- ─── 3. INTERVIEWS TABLE ────────────────────────────────────────────────────

create table public.interviews (
  id uuid default gen_random_uuid() not null primary key,
  user_id uuid references public.profiles on delete cascade not null,
  resume_id uuid references public.resumes on delete set null,
  job_title text not null,
  company_name text,
  industry text not null,
  seniority_level text default 'junior',
  job_description text,
  interview_type text default 'behavioral',
  status text default 'setup' not null,
  question_count integer default 10,
  current_question integer default 0,
  duration_seconds integer,
  started_at timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  constraint valid_status check (status in ('setup', 'in_progress', 'completed', 'cancelled')),
  constraint valid_interview_type check (interview_type in ('behavioral', 'technical', 'mixed')),
  constraint valid_seniority check (seniority_level in ('intern', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'))
);

comment on table public.interviews is 'Interview sessions created by users';

-- ─── 4. QUESTIONS TABLE ─────────────────────────────────────────────────────

create table public.questions (
  id uuid default gen_random_uuid() not null primary key,
  interview_id uuid references public.interviews on delete cascade not null,
  question_order integer not null,
  question_text text not null,
  question_type text default 'behavioral',
  audio_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  constraint valid_question_type check (question_type in ('situational', 'technical', 'behavioral'))
);

comment on table public.questions is 'AI-generated interview questions';

-- ─── 5. ANSWERS TABLE ───────────────────────────────────────────────────────

create table public.answers (
  id uuid default gen_random_uuid() not null primary key,
  question_id uuid references public.questions on delete cascade not null,
  interview_id uuid references public.interviews on delete cascade not null,
  transcript text not null,
  audio_url text,
  duration_seconds integer,
  filler_word_count integer default 0,
  words_per_minute integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

comment on table public.answers is 'User answer transcripts for interview questions';

-- ─── 6. RESULTS TABLE ───────────────────────────────────────────────────────

create table public.results (
  id uuid default gen_random_uuid() not null primary key,
  interview_id uuid references public.interviews on delete cascade not null unique,
  user_id uuid references public.profiles on delete cascade not null,
  overall_score integer not null default 0,
  situation_score integer default 0,
  task_score integer default 0,
  action_score integer default 0,
  result_score integer default 0,
  communication_score integer default 0,
  problem_solving_score integer default 0,
  leadership_score integer default 0,
  adaptability_score integer default 0,
  filler_words_level text default 'medium',
  pacing_level text default 'optimal',
  skill_radar jsonb,
  ai_summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  constraint valid_filler_level check (filler_words_level in ('low', 'medium', 'high')),
  constraint valid_pacing check (pacing_level in ('slow', 'optimal', 'fast')),
  constraint score_range check (overall_score >= 0 and overall_score <= 100)
);

comment on table public.results is 'AI-generated interview scoring and analysis';

-- ─── 7. FEEDBACK ITEMS TABLE ────────────────────────────────────────────────

create table public.feedback_items (
  id uuid default gen_random_uuid() not null primary key,
  result_id uuid references public.results on delete cascade not null,
  priority integer not null default 1,
  title text not null,
  description text not null,
  category text default 'content',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,

  constraint valid_category check (category in ('communication', 'content', 'structure', 'delivery'))
);

comment on table public.feedback_items is 'Actionable improvement suggestions from AI analysis';

-- ─── INDEXES ─────────────────────────────────────────────────────────────────

create index idx_resumes_user_id on public.resumes(user_id);
create index idx_interviews_user_id on public.interviews(user_id);
create index idx_interviews_status on public.interviews(status);
create index idx_questions_interview_id on public.questions(interview_id);
create index idx_answers_interview_id on public.answers(interview_id);
create index idx_answers_question_id on public.answers(question_id);
create index idx_results_user_id on public.results(user_id);
create index idx_results_interview_id on public.results(interview_id);
create index idx_feedback_items_result_id on public.feedback_items(result_id);

-- ─── AUTH TRIGGER: Auto-create profile on signup ─────────────────────────────

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, avatar_url, email)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url',
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────────────────────

-- Helper function: check if user owns the interview
create or replace function public.is_interview_owner(p_interview_id uuid)
returns boolean as $$
  select exists(
    select 1
    from public.interviews
    where id = p_interview_id and user_id = auth.uid()
  );
$$ language sql security definer;

-- Helper function: check if user owns the result
create or replace function public.is_result_owner(p_result_id uuid)
returns boolean as $$
  select exists(
    select 1
    from public.results
    where id = p_result_id and user_id = auth.uid()
  );
$$ language sql security definer;

-- Profiles
alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using ((select auth.uid()) = id);

create policy "Users can update own profile"
  on public.profiles for update
  using ((select auth.uid()) = id);

-- Resumes
alter table public.resumes enable row level security;

create policy "Users can view own resumes"
  on public.resumes for select
  using ((select auth.uid()) = user_id);

create policy "Users can insert own resumes"
  on public.resumes for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update own resumes"
  on public.resumes for update
  using ((select auth.uid()) = user_id);

create policy "Users can delete own resumes"
  on public.resumes for delete
  using ((select auth.uid()) = user_id);

-- Interviews
alter table public.interviews enable row level security;

create policy "Users can view own interviews"
  on public.interviews for select
  using ((select auth.uid()) = user_id);

create policy "Users can insert own interviews"
  on public.interviews for insert
  with check ((select auth.uid()) = user_id);

create policy "Users can update own interviews"
  on public.interviews for update
  using ((select auth.uid()) = user_id);

create policy "Users can delete own interviews"
  on public.interviews for delete
  using ((select auth.uid()) = user_id);

-- Questions (read via interview ownership; writes are service-role only)
alter table public.questions enable row level security;

create policy "Users can view questions for own interviews"
  on public.questions for select
  using (is_interview_owner(interview_id));

-- Answers (read/write via interview ownership)
alter table public.answers enable row level security;

create policy "Users can view answers for own interviews"
  on public.answers for select
  using (is_interview_owner(interview_id));

create policy "Users can insert answers for own interviews"
  on public.answers for insert
  with check (is_interview_owner(interview_id));

create policy "Users can update answers for own interviews"
  on public.answers for update
  using (is_interview_owner(interview_id));

-- Results (read via ownership; writes are service-role only)
alter table public.results enable row level security;

create policy "Users can view own results"
  on public.results for select
  using ((select auth.uid()) = user_id);

-- Feedback Items (read via result ownership; writes are service-role only)
alter table public.feedback_items enable row level security;

create policy "Users can view feedback for own results"
  on public.feedback_items for select
  using (is_result_owner(result_id));

-- ─── STORAGE BUCKETS ────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false);
insert into storage.buckets (id, name, public) values ('audio', 'audio', false);
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);

-- Storage policies: resumes
create policy "Users can upload own resumes"
  on storage.objects for insert
  with check (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "Users can view own resumes"
  on storage.objects for select
  using (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "Users can delete own resumes"
  on storage.objects for delete
  using (bucket_id = 'resumes' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Storage policies: audio
create policy "Users can upload own audio"
  on storage.objects for insert
  with check (bucket_id = 'audio' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "Users can view own audio"
  on storage.objects for select
  using (bucket_id = 'audio' and (select auth.uid())::text = (storage.foldername(name))[1]);

-- Storage policies: avatars (public read)
create policy "Avatar images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Users can upload own avatar"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and (select auth.uid())::text = (storage.foldername(name))[1]);

create policy "Users can update own avatar"
  on storage.objects for update
  using (bucket_id = 'avatars' and (select auth.uid())::text = (storage.foldername(name))[1]);
