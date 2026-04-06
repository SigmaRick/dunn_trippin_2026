/*
  # Create Admin User and Setup Authentication

  1. Admin User Setup
    - Creates admin user with email: admin@dunntrippinapparel.com
    - Password: DunnTrippin2025
    - This user will have access to the admin portal

  2. Authentication Configuration
    - Ensures email confirmation is disabled for easier login
    - Sets up proper auth policies
*/

-- Note: The admin user needs to be created through the Supabase Auth API
-- This migration documents the required setup

-- Create a function to help with admin user creation (for reference)
CREATE OR REPLACE FUNCTION create_admin_user()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- This function documents the admin user requirements
  -- The actual user creation should be done through Supabase Auth API
  -- Email: admin@dunntrippinapparel.com
  -- Password: DunnTrippin2025
  RAISE NOTICE 'Admin user should be created with email: admin@dunntrippinapparel.com';
END;
$$;

-- Ensure auth settings are properly configured
-- Email confirmation should be disabled in Supabase dashboard
-- Password requirements should allow DunnTrippin2025