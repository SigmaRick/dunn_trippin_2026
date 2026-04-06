/*
  # Add Stripe Webhook Environment Variables Documentation

  1. Required Environment Variables
    - Document the required Stripe webhook environment variables
    - Provide instructions for setting up the webhook in Stripe Dashboard
    - Explain how to get the webhook secret

  2. Security
    - Emphasize the importance of proper webhook verification
    - Document best practices for webhook security
*/

-- This migration is for documentation purposes only
-- The actual environment variables must be set in the Supabase Dashboard

COMMENT ON TABLE orders IS 'Orders table for e-commerce with Stripe integration. Required environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET';

-- Create a function to document Stripe webhook setup
CREATE OR REPLACE FUNCTION document_stripe_webhook_setup()
RETURNS text
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN '
## Stripe Webhook Setup Instructions

1. **Create a webhook endpoint in Stripe Dashboard**:
   - Go to Stripe Dashboard > Developers > Webhooks
   - Click "Add endpoint"
   - Enter the webhook URL: https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe
   - Select events to listen for:
     - payment_intent.succeeded
     - payment_intent.payment_failed

2. **Get the webhook signing secret**:
   - After creating the webhook, Stripe will show a signing secret
   - Copy this secret

3. **Add the webhook secret to Supabase**:
   - Go to Supabase Dashboard > Settings > Edge Functions > Environment Variables
   - Add a new variable:
     - Key: STRIPE_WEBHOOK_SECRET
     - Value: [paste the signing secret from Stripe]

4. **Test the webhook**:
   - In Stripe Dashboard, click "Send test webhook" for your endpoint
   - Select an event type (e.g., payment_intent.succeeded)
   - Check the Supabase logs to verify the webhook was received and processed

5. **Troubleshooting**:
   - If you see "Missing stripe-signature header" errors, ensure the webhook is properly configured
   - Verify the STRIPE_WEBHOOK_SECRET is correctly set in Supabase
   - Check that the webhook URL is correct in Stripe Dashboard
';
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION document_stripe_webhook_setup() IS 'Returns documentation for setting up Stripe webhooks';