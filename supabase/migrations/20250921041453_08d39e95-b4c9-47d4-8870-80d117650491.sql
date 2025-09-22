-- Update RLS policies to fix admin access issues
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- Create new admin policies using the security definer function
CREATE POLICY "Admins can view all orders" ON public.orders
FOR SELECT USING (
  auth.uid() = user_id OR 
  public.is_admin(auth.uid())
);

CREATE POLICY "Admins can update all orders" ON public.orders  
FOR UPDATE USING (
  auth.uid() = user_id OR 
  public.is_admin(auth.uid())
);

-- Add policy for admins to view all profiles  
CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT USING (
  auth.uid() = user_id OR 
  public.is_admin(auth.uid())
);