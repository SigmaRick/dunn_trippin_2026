/*
  # Fix Authentication Setup

  This migration documents the required Supabase Auth configuration to resolve
  the "Email not confirmed" error for the admin user.

  ## Required Supabase Dashboard Settings:

  1. **Authentication > Settings > Email Auth**
     - Set "Enable email confirmations" to **false** (CRITICAL)
     - This allows users to sign in immediately without email confirmation

  2. **Authentication > Providers > Email**
     - Ensure "Enable email provider" is **true**
     - Set "Confirm email" to **false** (if available)

  3. **Authentication > Settings > Security**
     - Ensure password requirements allow "DunnTrippin2025"
     - Minimum password length should be 8 or less

  ## Manual Admin User Creation (if needed):

  If the automatic user creation fails, manually create the admin user:
  
  1. Go to Authentication > Users in Supabase dashboard
  2. Click "Add user"
  3. Enter:
     - Email: admin@dunntrippinapparel.com
     - Password: DunnTrippin2025
     - Auto Confirm User: ✅ (check this box)
  4. Click "Create user"

  ## Alternative: SQL User Creation

  If you have access to the SQL editor, you can create the user directly:
*/

-- Create admin user function (requires service role key)
CREATE OR REPLACE FUNCTION create_confirmed_admin_user()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_id uuid;
  result json;
BEGIN
  -- Insert user into auth.users with confirmed email
  INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_sent_at,
    confirmation_token,
    recovery_sent_at,
    recovery_token,
    email_change_sent_at,
    email_change,
    email_change_token_new,
    email_change_token_current,
    created_at,
    updated_at,
    raw_app_meta_data,
    raw_user_meta_data,
    is_super_admin,
    last_sign_in_at,
    phone,
    phone_confirmed_at,
    phone_change,
    phone_change_token,
    phone_change_sent_at,
    email_change_confirm_status,
    banned_until,
    reauthentication_token,
    reauthentication_sent_at
  ) VALUES (
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    'admin@dunntrippinapparel.com',
    crypt('DunnTrippin2025', gen_salt('bf')),
    now(),
    now(),
    '',
    null,
    '',
    null,
    '',
    '',
    '',
    now(),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    '{"role": "admin"}',
    false,
    null,
    null,
    null,
    '',
    '',
    null,
    0,
    null,
    '',
    null
  ) RETURNING id INTO user_id;

  -- Create identity record
  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    user_id,
    format('{"sub": "%s", "email": "%s"}', user_id::text, 'admin@dunntrippinapparel.com')::jsonb,
    'email',
    now(),
    now(),
    now()
  );

  result := json_build_object(
    'user_id', user_id,
    'email', 'admin@dunntrippinapparel.com',
    'status', 'created_and_confirmed'
  );

  RETURN result;
EXCEPTION
  WHEN unique_violation THEN
    RETURN json_build_object(
      'status', 'already_exists',
      'message', 'Admin user already exists'
    );
  WHEN OTHERS THEN
    RETURN json_build_object(
      'status', 'error',
      'message', SQLERRM
    );
END;
$$;

-- Note: This function requires elevated privileges and may not work with the anon key
-- It's provided for reference if you have service role access

COMMENT ON FUNCTION create_confirmed_admin_user() IS 'Creates a confirmed admin user - requires service role key';