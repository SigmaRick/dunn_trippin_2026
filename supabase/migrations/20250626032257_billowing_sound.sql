/*
  # Create admin user for Dunn Trippin' Apparel

  This migration creates the admin user account for the application.
  The admin user will be able to manage products through the admin portal.

  Admin credentials:
  - Email: admin@dunntrippinapparel.com
  - Password: DunnTrippin2025

  Note: This user will be created through Supabase Auth, not directly in the database.
  This file serves as documentation of the admin user setup.
*/

-- This migration is for documentation purposes only
-- The admin user should be created through Supabase Auth dashboard or API
-- Email: admin@dunntrippinapparel.com
-- Password: DunnTrippin2025

-- The user will automatically be added to auth.users table when created
-- No additional database changes needed for basic authentication