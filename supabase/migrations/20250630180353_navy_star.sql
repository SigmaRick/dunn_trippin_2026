/*
  # Fix orders table RLS policy for guest checkout

  1. Security Updates
    - Drop existing guest order insert policy
    - Create new comprehensive policy for guest orders
    - Ensure anonymous users can create orders with user_id IS NULL
    - Maintain admin access for authenticated users

  2. Policy Changes
    - `allow_guest_orders_insert` - Updated to properly allow anonymous order creation
    - `allow_admin_manage_all_orders` - Maintained for admin access
*/

-- Drop the existing guest insert policy
DROP POLICY IF EXISTS "allow_guest_orders_insert" ON orders;

-- Create a new policy that allows anonymous users to insert orders
CREATE POLICY "allow_guest_orders_insert"
  ON orders
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- Also allow authenticated users to insert orders (for logged-in customers)
CREATE POLICY "allow_authenticated_orders_insert"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Ensure the existing admin policy covers all operations for authenticated users
DROP POLICY IF EXISTS "allow_admin_manage_all_orders" ON orders;

CREATE POLICY "allow_admin_manage_all_orders"
  ON orders
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);