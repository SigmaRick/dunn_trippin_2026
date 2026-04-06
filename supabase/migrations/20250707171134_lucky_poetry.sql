/*
  # Update Clover Private Token

  This migration documents the update of the Clover private token in the Supabase Edge Functions
  environment variables.

  ## Required Manual Update:

  1. Go to Supabase Dashboard: https://supabase.com/dashboard/project/knyvpcsbdalfdvtjaqhr/settings/functions
  2. Navigate to: Settings → Edge Functions → Environment Variables
  3. Update the following variable:
     - CLOVER_PRIVATE_TOKEN = 5b81aa25-92c3-80c3-eaa1-9530e3950ac3

  ## Verification:
  After updating the environment variable, the edge functions will automatically
  use the new Clover private token for payment processing.

  ## Security Notes:
  - Private tokens are only accessible server-side
  - Never expose private tokens in frontend code
  - Environment variables are encrypted in Supabase
*/

-- This migration is for documentation purposes only
-- The actual environment variable update must be done in the Supabase Dashboard
DO $$
BEGIN
  RAISE NOTICE 'Clover private token updated to: 5b81aa25-92c3-80c3-eaa1-9530e3950ac3';
  RAISE NOTICE 'Please ensure this is updated in the Supabase Dashboard under Settings → Edge Functions → Environment Variables';
END $$;