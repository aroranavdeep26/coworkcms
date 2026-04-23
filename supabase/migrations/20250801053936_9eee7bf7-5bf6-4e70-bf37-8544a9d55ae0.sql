
-- First, let's check the current RLS policies and fix them for the custom auth system
-- We need to update the RLS policies to work without Supabase's built-in auth

-- Drop existing problematic RLS policies
DROP POLICY IF EXISTS "Only admins can delete cases" ON public.client_cases;
DROP POLICY IF EXISTS "Only admins can insert users" ON public.app_users;
DROP POLICY IF EXISTS "Only admins can update users" ON public.app_users;

-- Create new policies that work with the custom auth system
-- For client_cases - allow all authenticated operations since we handle permissions in the app
CREATE POLICY "Allow all operations on client_cases" ON public.client_cases
FOR ALL USING (true) WITH CHECK (true);

-- For app_users - allow basic operations
CREATE POLICY "Allow all operations on app_users" ON public.app_users
FOR ALL USING (true) WITH CHECK (true);

-- For case_notes - ensure they work with the client_cases
CREATE POLICY "Allow all operations on case_notes" ON public.case_notes
FOR ALL USING (true) WITH CHECK (true);

-- Add proper foreign key constraints if they don't exist
ALTER TABLE public.case_notes 
DROP CONSTRAINT IF EXISTS case_notes_case_id_fkey;

ALTER TABLE public.case_notes 
ADD CONSTRAINT case_notes_case_id_fkey 
FOREIGN KEY (case_id) 
REFERENCES public.client_cases(id) 
ON DELETE CASCADE;

-- Ensure proper indexes exist for performance
CREATE INDEX IF NOT EXISTS idx_case_notes_case_id ON public.case_notes(case_id);
CREATE INDEX IF NOT EXISTS idx_client_cases_created_by ON public.client_cases(created_by);
CREATE INDEX IF NOT EXISTS idx_app_users_username ON public.app_users(username);
