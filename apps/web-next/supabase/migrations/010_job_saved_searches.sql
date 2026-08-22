-- 010: job saved searches (re-search notifications) + tracker interview links
CREATE TABLE IF NOT EXISTS job_saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  location TEXT,
  use_cv BOOLEAN DEFAULT FALSE,
  min_match NUMERIC DEFAULT 70,
  last_seen_external_ids TEXT[] DEFAULT '{}',
  new_count INTEGER DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE job_saved_searches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own saved searches" ON job_saved_searches FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own saved searches" ON job_saved_searches FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own saved searches" ON job_saved_searches FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own saved searches" ON job_saved_searches FOR DELETE USING (auth.uid() = user_id);

-- Link a job application to an AI practice interview session
ALTER TABLE job_applications ADD COLUMN IF NOT EXISTS interview_session_id UUID REFERENCES interviews(id) ON DELETE SET NULL;
