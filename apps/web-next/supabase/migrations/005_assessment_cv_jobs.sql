-- ============================================================
-- Migration 005: Assessment Test, CV Builder, Job Finder & Tracker
-- ============================================================

-- ─── 1. ASSESSMENTS ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL CHECK (session_type IN ('working_principle', 'cognitive_iq', 'papi_kostick', 'unified')),
  language TEXT NOT NULL DEFAULT 'id' CHECK (language IN ('id', 'en')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  current_section TEXT,
  company_name TEXT,
  total_score NUMERIC,
  max_score NUMERIC,
  percentage NUMERIC,
  iq_score INTEGER,
  iq_category TEXT,
  papi_categories JSONB,
  papi_dimensions JSONB,
  duration_seconds INTEGER,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assessments" ON assessments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own assessments" ON assessments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own assessments" ON assessments FOR UPDATE USING (auth.uid() = user_id);

-- ─── 2. ASSESSMENT QUESTIONS ─────────────────────────────────
CREATE TABLE IF NOT EXISTS assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT,
  options JSONB,
  correct_answer TEXT,
  explanation TEXT,
  category TEXT,
  pair_a TEXT,
  pair_b TEXT,
  papi_category_a TEXT,
  papi_category_b TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE assessment_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assessment questions" ON assessment_questions FOR SELECT
  USING (EXISTS (SELECT 1 FROM assessments WHERE assessments.id = assessment_questions.assessment_id AND assessments.user_id = auth.uid()));
CREATE POLICY "Service can insert assessment questions" ON assessment_questions FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM assessments WHERE assessments.id = assessment_questions.assessment_id AND assessments.user_id = auth.uid()));

-- ─── 3. ASSESSMENT ANSWERS ──────────────────────────────────
CREATE TABLE IF NOT EXISTS assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  user_answer TEXT,
  selected_pair TEXT CHECK (selected_pair IN ('a', 'b')),
  score NUMERIC,
  is_correct BOOLEAN,
  duration_seconds INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE assessment_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own assessment answers" ON assessment_answers FOR SELECT
  USING (EXISTS (SELECT 1 FROM assessments WHERE assessments.id = assessment_answers.assessment_id AND assessments.user_id = auth.uid()));
CREATE POLICY "Users can insert own assessment answers" ON assessment_answers FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM assessments WHERE assessments.id = assessment_answers.assessment_id AND assessments.user_id = auth.uid()));

-- ─── 4. CV ANALYSES ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cv_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  cv_text TEXT,
  job_description TEXT,
  ats_score NUMERIC,
  keyword_score NUMERIC,
  format_score NUMERIC,
  section_feedback JSONB,
  suggestions JSONB,
  matched_keywords TEXT[],
  missing_keywords TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE cv_analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own cv analyses" ON cv_analyses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own cv analyses" ON cv_analyses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own cv analyses" ON cv_analyses FOR DELETE USING (auth.uid() = user_id);

-- ─── 5. CV BUILDS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cv_builds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'Untitled CV',
  template TEXT NOT NULL DEFAULT 'professional' CHECK (template IN ('professional', 'modern', 'minimalist')),
  personal_info JSONB DEFAULT '{}',
  summary TEXT,
  experience JSONB DEFAULT '[]',
  education JSONB DEFAULT '[]',
  skills JSONB DEFAULT '[]',
  projects JSONB DEFAULT '[]',
  certifications JSONB DEFAULT '[]',
  custom_sections JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE cv_builds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own cv builds" ON cv_builds FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own cv builds" ON cv_builds FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own cv builds" ON cv_builds FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own cv builds" ON cv_builds FOR DELETE USING (auth.uid() = user_id);

-- ─── 6. JOB LISTINGS (cached from search) ───────────────────
CREATE TABLE IF NOT EXISTS job_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  external_id TEXT,
  title TEXT NOT NULL,
  company TEXT,
  location TEXT,
  job_type TEXT,
  description TEXT,
  requirements TEXT[],
  salary_range TEXT,
  apply_url TEXT,
  source TEXT,
  match_score NUMERIC,
  match_breakdown JSONB,
  is_saved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own job listings" ON job_listings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own job listings" ON job_listings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own job listings" ON job_listings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own job listings" ON job_listings FOR DELETE USING (auth.uid() = user_id);

-- ─── 7. JOB APPLICATIONS (tracker) ─────────────────────────
CREATE TABLE IF NOT EXISTS job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  job_listing_id UUID REFERENCES job_listings(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  company TEXT,
  status TEXT NOT NULL DEFAULT 'saved' CHECK (status IN ('saved', 'applied', 'interview', 'offer', 'accepted', 'rejected')),
  notes TEXT,
  applied_at TIMESTAMPTZ,
  next_action TEXT,
  deadline TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own job applications" ON job_applications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own job applications" ON job_applications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own job applications" ON job_applications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own job applications" ON job_applications FOR DELETE USING (auth.uid() = user_id);

-- ─── INDEXES ────────────────────────────────────────────────
CREATE INDEX idx_assessments_user ON assessments(user_id);
CREATE INDEX idx_assessment_questions_assessment ON assessment_questions(assessment_id);
CREATE INDEX idx_assessment_answers_assessment ON assessment_answers(assessment_id);
CREATE INDEX idx_cv_analyses_user ON cv_analyses(user_id);
CREATE INDEX idx_cv_builds_user ON cv_builds(user_id);
CREATE INDEX idx_job_listings_user ON job_listings(user_id);
CREATE INDEX idx_job_applications_user ON job_applications(user_id);
CREATE INDEX idx_job_applications_status ON job_applications(user_id, status);
