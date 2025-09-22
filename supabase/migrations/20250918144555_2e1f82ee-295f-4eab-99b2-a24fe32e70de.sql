-- Create admin user directly in auth.users table
-- Note: This is a special case for creating the initial admin user
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'admin123@gmail.com',
  crypt('admin123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"display_name": "Administrator"}',
  false,
  'authenticated'
) ON CONFLICT (email) DO NOTHING;

-- Insert admin profile
INSERT INTO public.profiles (
  user_id,
  email,
  display_name,
  role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin123@gmail.com',
  'Administrator',
  'admin'
) ON CONFLICT (user_id) DO UPDATE SET
  role = 'admin',
  display_name = 'Administrator';