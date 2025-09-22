-- Create admin user using valid email format
-- Use admin@company.com instead of admin123@gmail.com which is rejected by Supabase

-- First, check if we need to update any existing profiles
UPDATE public.profiles 
SET role = 'admin', display_name = 'Administrator'
WHERE email = 'admin@company.com';

-- Insert admin profile if it doesn't exist
INSERT INTO public.profiles (
  user_id,
  email, 
  display_name,
  role
) 
SELECT 
  id,
  'admin@company.com',
  'Administrator', 
  'admin'::user_role
FROM auth.users 
WHERE email = 'admin@company.com'
AND NOT EXISTS (
  SELECT 1 FROM public.profiles WHERE email = 'admin@company.com'
);