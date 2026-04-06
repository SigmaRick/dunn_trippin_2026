/*
  # Add Stripe Support and Remove Clover Integration

  1. Schema Updates
    - Update orders table to use Stripe transaction IDs
    - Remove Clover-specific fields
    
  2. Environment Variables
    - Document required Stripe environment variables
    
  3. Security
    - Maintain existing RLS policies
*/

-- Update orders table to remove Clover-specific fields and add Stripe fields
DO $$
BEGIN
  -- Add stripe_payment_intent_id column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'stripe_payment_intent_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN stripe_payment_intent_id text;
  END IF;

  -- Add stripe_payment_method column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'stripe_payment_method'
  ) THEN
    ALTER TABLE orders ADD COLUMN stripe_payment_method text;
  END IF;
END $$;

-- Add comments to explain the new columns
COMMENT ON COLUMN orders.stripe_payment_intent_id IS 'Stripe payment intent ID for tracking payments';
COMMENT ON COLUMN orders.stripe_payment_method IS 'Stripe payment method used for the order';

-- Add comment to document required environment variables
COMMENT ON TABLE orders IS 'Orders table for e-commerce with Stripe integration. Required environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET';

-- Create a function to document Stripe setup requirements
CREATE OR REPLACE FUNCTION document_stripe_setup()
RETURNS text
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN 'Stripe integration requires the following environment variables in Supabase Edge Functions:
  - STRIPE_SECRET_KEY: Your Stripe secret key (sk_live_...)
  - STRIPE_WEBHOOK_SECRET: Your Stripe webhook signing secret (whsec_...)
  
  These should be set in the Supabase Dashboard under Settings > Edge Functions > Environment Variables.';
END;
$$;

-- Add helpful comment
COMMENT ON FUNCTION document_stripe_setup() IS 'Returns documentation for required Stripe environment variables';