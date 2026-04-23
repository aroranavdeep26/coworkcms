-- Remove foreign key constraints and update schema for Supabase auth

-- First, remove the foreign key constraints
ALTER TABLE public.case_notes DROP CONSTRAINT IF EXISTS case_notes_created_by_fkey;
ALTER TABLE public.client_cases DROP CONSTRAINT IF EXISTS client_cases_created_by_fkey;
ALTER TABLE public.client_cases DROP CONSTRAINT IF EXISTS client_cases_updated_by_fkey;

-- Remove overly permissive RLS policies and implement proper user-based access control

-- Drop existing permissive policies on client_cases
DROP POLICY IF EXISTS "All users can create cases" ON public.client_cases;
DROP POLICY IF EXISTS "All users can update cases" ON public.client_cases;
DROP POLICY IF EXISTS "All users can view cases" ON public.client_cases;
DROP POLICY IF EXISTS "Allow all operations on client_cases" ON public.client_cases;

-- Drop existing permissive policies on case_notes
DROP POLICY IF EXISTS "All users can create notes" ON public.case_notes;
DROP POLICY IF EXISTS "All users can delete notes" ON public.case_notes;
DROP POLICY IF EXISTS "All users can update notes" ON public.case_notes;
DROP POLICY IF EXISTS "All users can view notes" ON public.case_notes;
DROP POLICY IF EXISTS "Allow all operations on case_notes" ON public.case_notes;

-- Drop existing permissive policies on app_users
DROP POLICY IF EXISTS "Allow all operations on app_users" ON public.app_users;
DROP POLICY IF EXISTS "Users can view all users" ON public.app_users;

-- Now drop the app_users table
DROP TABLE IF EXISTS public.app_users;

-- Create proper RLS policies for client_cases (users can only access their own cases)
CREATE POLICY "Users can view their own cases" 
ON public.client_cases 
FOR SELECT 
USING (auth.uid() = created_by);

CREATE POLICY "Users can create cases" 
ON public.client_cases 
FOR INSERT 
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own cases" 
ON public.client_cases 
FOR UPDATE 
USING (auth.uid() = created_by OR auth.uid() = updated_by);

-- Create proper RLS policies for case_notes (users can only access notes for their cases)
CREATE POLICY "Users can view notes for their cases" 
ON public.case_notes 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.client_cases 
    WHERE client_cases.id = case_notes.case_id 
    AND client_cases.created_by = auth.uid()
  )
);

CREATE POLICY "Users can create notes for their cases" 
ON public.case_notes 
FOR INSERT 
WITH CHECK (
  auth.uid() = created_by AND
  EXISTS (
    SELECT 1 FROM public.client_cases 
    WHERE client_cases.id = case_notes.case_id 
    AND client_cases.created_by = auth.uid()
  )
);

CREATE POLICY "Users can update notes for their cases" 
ON public.case_notes 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.client_cases 
    WHERE client_cases.id = case_notes.case_id 
    AND client_cases.created_by = auth.uid()
  )
);

CREATE POLICY "Users can delete notes for their cases" 
ON public.case_notes 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.client_cases 
    WHERE client_cases.id = case_notes.case_id 
    AND client_cases.created_by = auth.uid()
  )
);