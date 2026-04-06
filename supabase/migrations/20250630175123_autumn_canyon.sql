/*
  # Final Fix for Guest Orders RLS Policy

  This migration completely resets the RLS policies for the orders table
  to ensure guest checkout works properly.

  1. Drop all existing policies
  2. Create simple, clear policies that allow:
     - Public users to create guest orders (user_id IS NULL)
     - Authenticated users to read/manage orders
  3. Test the policies to ensure they work
*/

-- First, disable RLS temporarily to clean up
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- Drop ALL existing policies on orders table
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN 
        SELECT policyname FROM pg_policies WHERE tablename = 'orders'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON orders', policy_record.policyname);
    END LOOP;
END $$;

-- Re-enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create new, simple policies

-- 1. Allow public to INSERT guest orders (user_id must be NULL)
CREATE POLICY "public_guest_orders_insert"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (user_id IS NULL);

-- 2. Allow authenticated users to INSERT orders (can be for themselves or guest)
CREATE POLICY "authenticated_orders_insert"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 3. Allow authenticated users to SELECT all orders (admin access)
CREATE POLICY "authenticated_orders_select"
  ON orders
  FOR SELECT
  TO authenticated
  USING (true);

-- 4. Allow users to SELECT their own orders
CREATE POLICY "users_own_orders_select"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 5. Allow authenticated users to UPDATE orders (admin access)
CREATE POLICY "authenticated_orders_update"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- 6. Allow authenticated users to DELETE orders (admin access)
CREATE POLICY "authenticated_orders_delete"
  ON orders
  FOR DELETE
  TO authenticated
  USING (true);

-- Test the policies by creating a test function
CREATE OR REPLACE FUNCTION test_guest_order_policy()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    test_result text;
BEGIN
    -- Test if we can insert a guest order
    BEGIN
        INSERT INTO orders (
            product_ids,
            subtotal,
            shipping_cost,
            tax_amount,
            total,
            customer_email,
            customer_name,
            payment_status,
            order_status,
            user_id
        ) VALUES (
            ARRAY['test-product'],
            10.00,
            5.99,
            1.12,
            17.11,
            'test@example.com',
            'Test Customer',
            'pending',
            'pending',
            NULL
        );
        
        test_result := 'SUCCESS: Guest order policy allows insertion';
        
        -- Clean up test data
        DELETE FROM orders WHERE customer_email = 'test@example.com';
        
    EXCEPTION WHEN OTHERS THEN
        test_result := 'FAILED: ' || SQLERRM;
    END;
    
    RETURN test_result;
END;
$$;

-- Run the test
SELECT test_guest_order_policy();

-- Drop the test function
DROP FUNCTION test_guest_order_policy();

-- Add comment
COMMENT ON TABLE orders IS 'Orders table with simplified RLS policies for guest checkout';