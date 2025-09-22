-- Update the handle_new_user function to use rajrishu371@gmail.com as admin email
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, email, display_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
    CASE 
      WHEN NEW.email = 'rajrishu371@gmail.com' THEN 'admin'::user_role
      WHEN NEW.email = 'admin@gmail.com' THEN 'admin'::user_role  -- Keep old email support
      WHEN NEW.email = 'admin@test.com' THEN 'admin'::user_role  -- Keep old email support
      WHEN NEW.email = 'admin@company.com' THEN 'admin'::user_role  -- Keep old email support
      WHEN NEW.email = 'admin123@gmail.com' THEN 'admin'::user_role  -- Keep old email support
      ELSE 'user'::user_role
    END
  );
  RETURN NEW;
END;
$function$;