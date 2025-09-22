-- Fix the relationship between orders and profiles tables
-- Add foreign key constraints to ensure proper relationships

-- First, add foreign key constraint for orders -> profiles relationship
ALTER TABLE public.orders 
ADD CONSTRAINT orders_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES public.profiles(user_id) 
ON DELETE CASCADE;

-- Add foreign key constraint for orders -> products relationship  
ALTER TABLE public.orders 
ADD CONSTRAINT orders_product_id_fkey 
FOREIGN KEY (product_id) REFERENCES public.products(id) 
ON DELETE CASCADE;

-- Update RLS policies to be more explicit about admin access
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON public.orders;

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
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT USING (
  auth.uid() = user_id OR 
  public.is_admin(auth.uid())
);