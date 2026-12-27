-- Allow logged-out visitors to submit contact and syndicator inquiries.
-- Existing authenticated users can still insert their own rows.

DROP POLICY IF EXISTS "feedback_insert_anon" ON public.feedback;
CREATE POLICY "feedback_insert_anon"
  ON public.feedback
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

DROP POLICY IF EXISTS "feedback_insert_authenticated" ON public.feedback;
CREATE POLICY "feedback_insert_authenticated"
  ON public.feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());
