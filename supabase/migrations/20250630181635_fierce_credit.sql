/*
  # Fix orders RLS policy for anonymous checkout

  1. Policy Updates
    - Update the anonymous insert policy to be more permissive
    - Ensure anonymous users can create orders during checkout
  
  2. Security
    - Maintain security while allowing anonymous checkout
    - Keep authenticated user policies intact
*/

-- Drop the existing policy if it exists
DROP POLICY IF EXISTS "allow_anon_insert_orders" ON orders;

-- Create a new policy that allows anonymous users to insert orders
CREATE POLICY "allow_anon_insert_orders"
  ON orders
  FOR INSERT
  TO anon
  WITH CHECK (true);

-- Ensure the policy for authenticated users remains intact
DROP POLICY IF EXISTS "allow_authenticated_all_orders" ON orders;

CREATE POLICY "allow_authenticated_all_orders"
  ON orders
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);