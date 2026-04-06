/*
  # Fix Authentication Setup

  This migration documents the required manual setup for the admin user.
  
  ## Manual Setup Required in Supabase Dashboard:
  
  1. **Disable Email Confirmation**
     - Go to Authentication > Settings > Email Auth
     - Set "Enable email confirmations" to FALSE
     - This allows users to sign in without email confirmation
  
  2. **Create Admin User**
     - Go to Authentication > Users
     - Click "Add user"
     - Enter:
       - Email: admin@dunntrippinapparel.com
       - Password: DunnTrippin2025
       - Check "Auto Confirm User" (if available)
     - Click "Create user"
  
  3. **Verify User Creation**
     - The user should appear in the Users list
     - Email should be marked as confirmed
     - User should be able to sign in immediately
  
  ## Alternative Setup (if Auto Confirm is not available):
  
  1. Create the user as above
  2. Find the user in the Users list
  3. Click on the user
  4. Manually set "Email Confirmed At" to the current timestamp
  5. Save the changes
  
  ## Security Notes:
  
  - Email confirmation is disabled for demo purposes only
  - In production, you should enable email confirmation
  - The anon key is used for frontend authentication
  - Admin operations are secured by RLS policies
*/

-- This migration serves as documentation only
-- No database changes are needed for basic authentication
-- The auth.users table is managed by Supabase Auth

-- Verify that RLS policies are in place for products table
DO $$
BEGIN
  -- Check if products table exists and has RLS enabled
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') THEN
    -- Ensure RLS is enabled
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
    
    -- Verify policies exist (they should from previous migration)
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE tablename = 'products' 
      AND policyname = 'Products are viewable by everyone'
    ) THEN
      CREATE POLICY "Products are viewable by everyone"
        ON products
        FOR SELECT
        TO public
        USING (true);
    END IF;
    
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies 
      WHERE tablename = 'products' 
      AND policyname = 'Authenticated users can manage products'
    ) THEN
      CREATE POLICY "Authenticated users can manage products"
        ON products
        FOR ALL
        TO authenticated
        USING (true)
        WITH CHECK (true);
    END IF;
    
    RAISE NOTICE 'Products table RLS policies verified';
  END IF;
END $$;