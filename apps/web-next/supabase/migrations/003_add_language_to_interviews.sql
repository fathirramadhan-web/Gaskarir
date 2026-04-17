-- Add language column to interviews table
ALTER TABLE interviews ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'id' CHECK (language IN ('id', 'en'));

-- Comment on column for documentation
COMMENT ON COLUMN interviews.language IS 'Selected language for the interview session (id = Indonesian, en = English)';
