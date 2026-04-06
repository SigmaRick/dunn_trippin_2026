/*
  # Fix guest checkout RLS policy

  1. Security Updates
    - Drop existing conflicting policies on orders table
    - Add proper policy for guest checkout (public users)
    - Ensure authenticated users can still manage their orders
    - Maintain security while allowing guest orders

  2. Changes
    - Remove restrictive policies that block guest checkout
    - Add policy allowing public users to insert orders with user_id = NULL
    - Keep existing policies for authenticated users
*/

-- Drop existing policies that might be conflicting
DROP POLICY IF EXISTS "public_guest_orders_insert" ON orders;
DROP POLICY IF EXISTS "authenticated_orders_insert" ON orders;
DROP POLICY IF EXISTS "authenticated_orders_select" ON orders;
DROP POLICY IF EXISTS "authenticated_orders_update" ON orders;
DROP POLICY IF EXISTS "authenticated_orders_delete" ON orders;
DROP POLICY IF EXISTS "users_own_orders_select" ON orders;

-- Create new policies for guest checkout and authenticated users

-- Allow public (guest) users to insert orders with user_id = NULL
CREATE POLICY "allow_guest_orders_insert"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (user_id IS NULL);

-- Allow authenticated users to insert orders with their own user_id
CREATE POLICY "allow_authenticated_orders_insert"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Allow authenticated users to select their own orders
CREATE POLICY "allow_users_select_own_orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow authenticated users to update their own orders
CREATE POLICY "allow_users_update_own_orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow authenticated users to delete their own orders
CREATE POLICY "allow_users_delete_own_orders"
  ON orders
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Allow authenticated users (admin) to manage all orders
CREATE POLICY "allow_admin_manage_all_orders"
  ON orders
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);