-- ============================================================
-- Migration 006: Unified Assessment Session + CV file_url
-- ============================================================

-- Add company_name to assessments for Working Principle relevance
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS company_name TEXT;

-- Update session_type check to include 'unified' for combined sessions
ALTER TABLE assessments DROP CONSTRAINT IF EXISTS assessments_session_type_check;
ALTER TABLE assessments ADD CONSTRAINT assessments_session_type_check 
  CHECK (session_type IN ('working_principle', 'cognitive_iq', 'papi_kostick', 'unified'));

-- Add current_section to track which test section the user is on in a unified session
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS current_section TEXT DEFAULT 'working_principle';

-- Add file_url to cv_analyses for file-based uploads
ALTER TABLE cv_analyses ADD COLUMN IF NOT EXISTS file_url TEXT;
