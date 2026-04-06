/*
  # Disable Email Confirmation for Admin Login

  This migration documents the required Supabase Auth configuration to resolve
  the "Email not confirmed" error for the admin user.

  ## CRITICAL: Required Supabase Dashboard Settings

  ### 1. Disable Email Confirmation (MOST IMPORTANT)
  - Go to: **Authentication → Settings → Email Auth**
  - Find: **"Enable email confirmations"**
  - Set to: **FALSE** (unchecked)
  - Click: **Save**

  ### 2. Alternative: Manually Confirm User
  If you prefer to keep email confirmation enabled globally:
  - Go to: **Authentication → Users**
  - Find user: **admin@dunntrippinapparel.com**
  - Click on the user
  - Set **"Email Confirmed At"** to current timestamp
  - Click **Save**

  ### 3. Verify Email Provider Settings
  - Go to: **Authentication → Providers → Email**
  - Ensure **"Enable email provider"** is **TRUE**
  - Ensure **"Confirm email"** is **FALSE** (if this option exists)

  ## Why This Happens
  
  When email confirmation is enabled, Supabase requires users to click a 
  confirmation link sent to their email before they can sign in. Since 
  admin@dunntrippinapparel.com is not a real email address, this confirmation
  cannot be completed.

  ## Solution Priority
  
  1. **BEST**: Disable email confirmation globally (step 1 above)
  2. **ALTERNATIVE**: Manually confirm the specific admin user (step 2 above)
  3. **NOT RECOMMENDED**: Use a real email address (requires email access)

  ## Testing After Fix
  
  After making the changes above:
  1. Wait 1-2 minutes for settings to propagate
  2. Try logging in again with:
     - Email: admin@dunntrippinapparel.com
     - Password: DunnTrippin2025
  3. Login should succeed without email confirmation
*/

-- This migration is for documentation only
-- All changes must be made in the Supabase Dashboard UI
-- No SQL changes are needed for email confirmation settings

-- Verify that our auth policies are still in place
DO $$
BEGIN
  -- Ensure RLS is enabled on products table
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') THEN
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
    RAISE NOTICE 'Products table RLS verified';
  END IF;
END $$;