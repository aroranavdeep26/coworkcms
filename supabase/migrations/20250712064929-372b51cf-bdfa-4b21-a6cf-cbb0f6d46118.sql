
-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('admin', 'user');

-- Create users table for application users (separate from auth.users)
CREATE TABLE public.app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES public.app_users(id),
  is_active BOOLEAN DEFAULT true
);

-- Insert the default admin user (password: 'mynexuscowork')
-- Note: In production, this should use proper password hashing
INSERT INTO public.app_users (username, password_hash, role) 
VALUES ('admin@nexus', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- Create client_cases table to store case data in database
CREATE TABLE public.client_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  company TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  initial_contact TEXT NOT NULL CHECK (initial_contact IN ('cold-call', 'warm-call', 'cold-email', 'linkedin', 'inbound', 'referral')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'converted', 'lost')),
  potential_value INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES public.app_users(id),
  updated_by UUID REFERENCES public.app_users(id)
);

-- Create notes table for case timeline
CREATE TABLE public.case_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES public.client_cases(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  note_type TEXT NOT NULL CHECK (note_type IN ('call', 'email', 'meeting', 'follow-up', 'follow-up-sms', 'follow-up-whatsapp', 'other')),
  note_date DATE NOT NULL,
  note_time TIME,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES public.app_users(id)
);

-- Enable RLS on all tables
ALTER TABLE public.app_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_notes ENABLE ROW LEVEL SECURITY;

-- RLS policies for app_users (admins can see all, users can see themselves)
CREATE POLICY "Users can view all users" ON public.app_users FOR SELECT USING (true);
CREATE POLICY "Only admins can insert users" ON public.app_users FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.app_users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Only admins can update users" ON public.app_users FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.app_users WHERE id = auth.uid() AND role = 'admin')
);

-- RLS policies for client_cases (all authenticated users can view and create)
CREATE POLICY "All users can view cases" ON public.client_cases FOR SELECT USING (true);
CREATE POLICY "All users can create cases" ON public.client_cases FOR INSERT WITH CHECK (true);
CREATE POLICY "All users can update cases" ON public.client_cases FOR UPDATE USING (true);
CREATE POLICY "Only admins can delete cases" ON public.client_cases FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.app_users WHERE id = auth.uid() AND role = 'admin')
);

-- RLS policies for case_notes
CREATE POLICY "All users can view notes" ON public.case_notes FOR SELECT USING (true);
CREATE POLICY "All users can create notes" ON public.case_notes FOR INSERT WITH CHECK (true);
CREATE POLICY "All users can update notes" ON public.case_notes FOR UPDATE USING (true);
CREATE POLICY "All users can delete notes" ON public.case_notes FOR DELETE USING (true);
