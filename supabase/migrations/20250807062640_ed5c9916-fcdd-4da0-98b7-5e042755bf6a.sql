-- Set up admin user for info@nexuscowork.in
-- First, let's find the user ID and insert the admin role
INSERT INTO public.user_roles (user_id, role)
SELECT au.id, 'admin'::app_role
FROM auth.users au
WHERE au.email = 'info@nexuscowork.in'
ON CONFLICT (user_id, role) DO NOTHING;