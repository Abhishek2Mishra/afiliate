-- Create admin account by inserting auth.users record with proper format
-- Using a UUID that won't conflict and proper Supabase auth structure

DO $$
DECLARE
    admin_user_id uuid := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
BEGIN
    -- Insert admin user into auth.users if not exists
    INSERT INTO auth.users (
        id,
        instance_id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        invited_at,
        confirmation_token,
        confirmation_sent_at,
        recovery_token,
        recovery_sent_at,
        email_change_token_new,
        email_change,
        email_change_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        is_super_admin,
        created_at,
        updated_at,
        phone,
        phone_confirmed_at,
        phone_change,
        phone_change_token,
        phone_change_sent_at,
        email_change_token_current,
        email_change_confirm_status,
        banned_until,
        reauthentication_token,
        reauthentication_sent_at,
        is_sso_user
    ) VALUES (
        admin_user_id,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        'admin@company.com',
        crypt('admin123', gen_salt('bf')),
        NOW(),
        NULL,
        '',
        NULL,
        '',
        NULL,
        '',
        '',
        NULL,
        NULL,
        '{"provider": "email", "providers": ["email"]}',
        '{"display_name": "Administrator"}',
        false,
        NOW(),
        NOW(),
        NULL,
        NULL,
        '',
        '',
        NULL,
        '',
        0,
        NULL,
        '',
        NULL,
        false
    ) ON CONFLICT (email) DO NOTHING;

    -- Update or insert admin profile
    INSERT INTO public.profiles (
        user_id,
        email,
        display_name,
        role
    ) VALUES (
        admin_user_id,
        'admin@company.com',
        'Administrator',
        'admin'::user_role
    ) ON CONFLICT (user_id) DO UPDATE SET
        role = 'admin'::user_role,
        display_name = 'Administrator',
        email = 'admin@company.com';

END $$;