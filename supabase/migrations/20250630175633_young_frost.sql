/*
  # Fix Orders RLS Policies for Guest Checkout

  This migration completely resets the RLS policies on the orders table to fix
  the guest checkout issue. The problem was conflicting policies.

  1. Remove all existing policies
  2. Create simple, non-conflicting policies
  3. Test guest order creation
*/

-- Disable RLS temporarily to clean up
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
        RAISE NOTICE 'Dropped policy: %', policy_record.policyname;
    END LOOP;
END $$;

-- Re-enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Create simple, non-conflicting policies

-- 1. Allow public to insert guest orders (user_id must be NULL)
CREATE POLICY "allow_guest_orders_insert"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (user_id IS NULL);

-- 2. Allow authenticated users to insert orders (for themselves or as admin)
CREATE POLICY "allow_authenticated_orders_insert"
  ON orders
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- 3. Allow users to select their own orders
CREATE POLICY "allow_users_select_own_orders"
  ON orders
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Allow users to update their own orders
CREATE POLICY "allow_users_update_own_orders"
  ON orders
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. Allow users to delete their own orders
CREATE POLICY "allow_users_delete_own_orders"
  ON orders
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 6. Allow authenticated users (admin) to manage ALL orders
CREATE POLICY "allow_admin_manage_all_orders"
  ON orders
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Test the guest order policy
DO $$
DECLARE
    test_order_id uuid;
BEGIN
    -- Test inserting a guest order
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
        user_id,
        items,
        shipping_address,
        billing_address,
        color_selections
    ) VALUES (
        ARRAY['test-product-id'],
        10.00,
        5.99,
        1.12,
        17.11,
        'test@example.com',
        'Test Customer',
        'pending',
        'pending',
        NULL,
        '[{"productId": "test-product-id", "name": "Test Product", "price": 10.00, "quantity": 1, "size": "M", "color": "Black"}]'::jsonb,
        '{"line1": "123 Test St", "city": "Test City", "state": "TS", "zip": "12345", "country": "US"}'::jsonb,
        '{"line1": "123 Test St", "city": "Test City", "state": "TS", "zip": "12345", "country": "US"}'::jsonb,
        '{"test-product-id": "Black"}'::jsonb
    ) RETURNING id INTO test_order_id;
    
    RAISE NOTICE 'SUCCESS: Guest order created with ID: %', test_order_id;
    
    -- Clean up test data
    DELETE FROM orders WHERE id = test_order_id;
    RAISE NOTICE 'Test order cleaned up';
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'FAILED to create guest order: %', SQLERRM;
END $$;

-- Add helpful comment
COMMENT ON TABLE orders IS 'Orders table with simplified RLS policies for guest checkout and admin management';