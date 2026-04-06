/*
  # Update Clover E-commerce Keys Documentation

  This migration documents the correct Clover E-commerce keys that should be used
  for the iframe integration.

  ## Required Environment Variable Updates in Supabase Dashboard:

  1. Go to: Settings → Edge Functions → Environment Variables
  2. Update the following variable:
     - CLOVER_PRIVATE_TOKEN = c4a5fb7c-9266-f81c-f3bf-511fc42a4ad5

  ## Frontend Environment Variables (already updated):
  - VITE_CLOVER_MERCHANT_ID = 518993421123332
  - VITE_CLOVER_PUBLIC_TOKEN = 1902f542aa94f318df631c4c638c22d4

  ## Important Notes:
  - The previous value was a REST API private key, not the E-commerce private key
  - The E-commerce keys are required for iframe integration
  - This change is critical for payment processing to work correctly
*/

-- This migration is for documentation purposes only
-- The actual environment variable update must be done in the Supabase Dashboard
DO $$
BEGIN
  RAISE NOTICE 'Clover E-commerce private token should be updated to: c4a5fb7c-9266-f81c-f3bf-511fc42a4ad5';
  RAISE NOTICE 'Please update this in the Supabase Dashboard under Settings → Edge Functions → Environment Variables';
END $$;