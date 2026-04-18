CREATE TABLE IF NOT EXISTS public.question_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  result_id UUID NOT NULL REFERENCES public.results(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  user_answer_summary TEXT NOT NULL,
  example_answer TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.question_reviews ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own question reviews mapping through results
CREATE POLICY "Users can view own question reviews"
  ON public.question_reviews
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.results
      WHERE results.id = question_reviews.result_id
      AND results.user_id = auth.uid()
    )
  );

-- Service role has full access (used by our webhook/admin clients)
-- Note: the default admin role usually bypasses RLS, but explicit policy is fine.
