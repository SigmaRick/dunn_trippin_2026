/*
  # Update Clover Production Credentials

  This migration documents the updated Clover API credentials that need to be
  set in the Supabase Edge Functions environment variables.

  ## Required Environment Variables in Supabase:

  1. Go to Supabase Dashboard: https://supabase.com/dashboard
  2. Select your project: knyvpcsbdalfdvtjaqhr
  3. Navigate to: Settings → Edge Functions → Environment Variables
  4. Update the following variables:

  ### Clover Production Credentials:
  - CLOVER_MERCHANT_ID = 518993421123332
  - CLOVER_PRIVATE_TOKEN = 5b81aa25-92c3-80c3-eaa1-9530e3950ac3

  ### Supabase Credentials (should already exist):
  - SUPABASE_URL = https://knyvpcsbdalfdvtjaqhr.supabase.co
  - SUPABASE_SERVICE_ROLE_KEY = [your service role key]

  ## Verification:
  After updating the environment variables, the edge functions will automatically
  use the production Clover API for payment processing.

  ## Security Notes:
  - Private tokens are only accessible server-side
  - Never expose private tokens in frontend code
  - Environment variables are encrypted in Supabase
*/

-- This migration is for documentation purposes only
-- The actual environment variables need to be updated in the Supabase Dashboard
DO $$
BEGIN
  RAISE NOTICE 'Clover credentials updated. Please update the environment variables in Supabase Dashboard.';
END $$;