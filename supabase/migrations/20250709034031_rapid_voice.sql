/*
  # Remove Clover Fields and Add Stripe Fields

  1. Schema Changes
    - Remove `clover_order_id` column from orders table
    - Ensure Stripe-specific columns exist
    - Update table comment to reflect Stripe integration
    
  2. Security
    - Maintain existing RLS policies
*/

-- Remove clover_order_id column if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'clover_order_id'
  ) THEN
    ALTER TABLE orders DROP COLUMN clover_order_id;
    RAISE NOTICE 'Removed clover_order_id column from orders table';
  END IF;
END $$;

-- Ensure Stripe-specific columns exist
DO $$
BEGIN
  -- Add stripe_payment_intent_id column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'stripe_payment_intent_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN stripe_payment_intent_id text;
    RAISE NOTICE 'Added stripe_payment_intent_id column to orders table';
  END IF;

  -- Add stripe_payment_method column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'stripe_payment_method'
  ) THEN
    ALTER TABLE orders ADD COLUMN stripe_payment_method text;
    RAISE NOTICE 'Added stripe_payment_method column to orders table';
  END IF;
END $$;

-- Add comments to explain the new columns
COMMENT ON COLUMN orders.stripe_payment_intent_id IS 'Stripe payment intent ID for tracking payments';
COMMENT ON COLUMN orders.stripe_payment_method IS 'Stripe payment method used for the order';

-- Update table comment to reflect Stripe integration
COMMENT ON TABLE orders IS 'Orders table for e-commerce with Stripe integration. Required environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET';