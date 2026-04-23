-- First, clean up orphaned data by setting invalid user IDs to NULL
UPDATE public.client_cases 
SET created_by = NULL 
WHERE created_by IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = created_by);

UPDATE public.client_cases 
SET updated_by = NULL 
WHERE updated_by IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = updated_by);

UPDATE public.case_notes 
SET created_by = NULL 
WHERE created_by IS NOT NULL 
AND NOT EXISTS (SELECT 1 FROM auth.users WHERE id = created_by);

-- Create user roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at timestamp with time zone DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check if user has admin role
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_roles.user_id = is_admin.user_id
      AND role = 'admin'
  );
$$;

-- Now add foreign key constraints with ON DELETE SET NULL
ALTER TABLE public.client_cases 
ADD CONSTRAINT fk_client_cases_created_by 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.client_cases 
ADD CONSTRAINT fk_client_cases_updated_by 
FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.case_notes 
ADD CONSTRAINT fk_case_notes_created_by 
FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;

-- Drop existing restrictive RLS policies
DROP POLICY IF EXISTS "Users can view their own cases" ON public.client_cases;
DROP POLICY IF EXISTS "Users can create cases" ON public.client_cases;
DROP POLICY IF EXISTS "Users can update their own cases" ON public.client_cases;

DROP POLICY IF EXISTS "Users can view notes for their cases" ON public.case_notes;
DROP POLICY IF EXISTS "Users can create notes for their cases" ON public.case_notes;
DROP POLICY IF EXISTS "Users can update notes for their cases" ON public.case_notes;
DROP POLICY IF EXISTS "Users can delete notes for their cases" ON public.case_notes;

-- Create new admin-friendly RLS policies for client_cases
CREATE POLICY "Anyone can view all cases" 
ON public.client_cases 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Users can create cases" 
ON public.client_cases 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Only admins can update cases" 
ON public.client_cases 
FOR UPDATE 
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can delete cases" 
ON public.client_cases 
FOR DELETE 
TO authenticated
USING (public.is_admin());

-- Create new admin-friendly RLS policies for case_notes
CREATE POLICY "Anyone can view all notes" 
ON public.case_notes 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Users can create notes" 
ON public.case_notes 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Only admins can update notes" 
ON public.case_notes 
FOR UPDATE 
TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can delete notes" 
ON public.case_notes 
FOR DELETE 
TO authenticated
USING (public.is_admin());

-- Create RLS policies for user_roles (only admins can manage roles)
CREATE POLICY "Anyone can view roles" 
ON public.user_roles 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Only admins can manage roles" 
ON public.user_roles 
FOR ALL 
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());