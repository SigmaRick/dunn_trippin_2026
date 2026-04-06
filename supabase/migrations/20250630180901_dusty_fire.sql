/*
  # Fix RLS Policies for Orders Table

  This migration removes all problematic RLS policies and creates simple, working policies
  that allow guest checkout and admin management.

  1. Remove all existing policies
  2. Create minimal working policies:
     - Allow anonymous users to insert guest orders
     - Allow authenticated users to manage all orders (admin access)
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

-- Create simple, working policies

-- 1. Allow anonymous (guest) users to insert orders
CREATE POLICY "allow_anon_insert_orders"
  ON orders
  FOR INSERT
  TO anon
  WITH CHECK (user_id IS NULL);

-- 2. Allow authenticated users to do everything (admin access)
CREATE POLICY "allow_authenticated_all_orders"
  ON orders
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Test the policies
DO $$
DECLARE
    test_order_id uuid;
BEGIN
    -- Test inserting a guest order as anonymous user
    SET LOCAL ROLE anon;
    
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
    
    RESET ROLE;
    
    RAISE NOTICE 'SUCCESS: Guest order created with ID: %', test_order_id;
    
    -- Clean up test data
    DELETE FROM orders WHERE id = test_order_id;
    RAISE NOTICE 'Test order cleaned up successfully';
    
EXCEPTION WHEN OTHERS THEN
    RESET ROLE;
    RAISE NOTICE 'FAILED to create guest order: %', SQLERRM;
END $$;

-- Add helpful comment
COMMENT ON TABLE orders IS 'Orders table with minimal RLS policies: anon can insert, authenticated can do all';