/*
  # Fix Guest Orders RLS Policy

  1. Policy Updates
    - Drop existing conflicting policies
    - Create new simplified policies for guest orders
    - Ensure public users can create orders without authentication
    - Maintain security for authenticated operations

  2. Security
    - Allow public INSERT for guest orders (user_id IS NULL)
    - Allow authenticated users to read their own orders
    - Allow authenticated users (admins) to manage all orders
    - Maintain data integrity and security
*/

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can read their own orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can create orders" ON orders;
DROP POLICY IF EXISTS "Public can create guest orders" ON orders;
DROP POLICY IF EXISTS "Admin users can manage all orders" ON orders;

-- Create new policies with proper permissions

-- 1. Allow public to create guest orders (user_id must be NULL)
CREATE POLICY "Allow public guest order creation"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (user_id IS NULL);

-- 2. Allow authenticated users to create orders for themselves
CREATE POLICY "Allow authenticated user order creation"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- 3. Allow users to read their own orders
CREATE POLICY "Users can read own orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Allow authenticated users (admins) to read all orders
CREATE POLICY "Admins can read all orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (true);

-- 5. Allow authenticated users (admins) to update and delete orders
CREATE POLICY "Admins can manage all orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Admins can delete orders"
  ON orders
  FOR DELETE
  TO authenticated
  USING (true);

-- Ensure RLS is enabled
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Add helpful comment
COMMENT ON TABLE orders IS 'Orders table with RLS policies allowing guest checkout and admin management';