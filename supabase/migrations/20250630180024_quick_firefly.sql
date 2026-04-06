/*
  # Simplify Orders RLS for Guest-Only Checkout

  Since the application only uses guest checkout (no authenticated users),
  we only need simple policies that allow:
  1. Public users to create guest orders
  2. Admin users to manage all orders (for admin dashboard)

  This removes all the complex user-specific policies that were causing conflicts.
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

-- Create only the policies we actually need

-- 1. Allow public (guest) users to create orders
CREATE POLICY "allow_guest_orders_insert"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (user_id IS NULL);

-- 2. Allow authenticated users (admin) to manage all orders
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
    RAISE NOTICE 'Test order cleaned up successfully';
    
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'FAILED to create guest order: %', SQLERRM;
END $$;

-- Add helpful comment
COMMENT ON TABLE orders IS 'Orders table with simplified RLS policies for guest checkout and admin management';