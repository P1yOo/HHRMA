-- Add demographic columns if table already exists
ALTER TABLE experiment_sessions ADD COLUMN IF NOT EXISTS respondent_name VARCHAR(100);
ALTER TABLE experiment_sessions ADD COLUMN IF NOT EXISTS respondent_age INT;
ALTER TABLE experiment_sessions ADD COLUMN IF NOT EXISTS respondent_job VARCHAR(100);

-- Grant privileges and enable RLS policies for Anon role in Supabase
-- Run this in Supabase SQL Editor:

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Disable RLS or create open policies for experiment data collection
ALTER TABLE experiment_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_trials ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaction_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anon insert experiment_sessions" ON experiment_sessions;
CREATE POLICY "Allow anon insert experiment_sessions" ON experiment_sessions
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon insert experiment_trials" ON experiment_trials;
CREATE POLICY "Allow anon insert experiment_trials" ON experiment_trials
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon insert interaction_logs" ON interaction_logs;
CREATE POLICY "Allow anon insert interaction_logs" ON interaction_logs
  FOR ALL TO anon, authenticated
  USING (true)
  WITH CHECK (true);
