/*
  # Fix Stripe Webhook Configuration

  This migration documents the required setup for Stripe webhooks and adds
  a manual payment processing function as a fallback.

  ## Required Stripe Webhook Setup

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

  ## Fallback Function for Manual Processing

  This migration also adds a function to manually process payment success
  if the webhook fails. This can be called from the checkout success page.
*/

-- Create a function to manually process payment success
CREATE OR REPLACE FUNCTION process_stripe_payment_success(order_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  order_record record;
  result json;
BEGIN
  -- Check if order exists
  SELECT * INTO order_record FROM orders WHERE id = order_id;
  
  IF order_record IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'message', 'Order not found',
      'order_id', order_id
    );
  END IF;
  
  -- Update order status
  UPDATE orders
  SET 
    payment_status = 'completed',
    order_status = 'confirmed',
    updated_at = now()
  WHERE id = order_id
  RETURNING * INTO order_record;
  
  -- Return success response
  RETURN json_build_object(
    'success', true,
    'message', 'Order payment status updated to completed',
    'order_id', order_id,
    'payment_status', 'completed',
    'order_status', 'confirmed',
    'updated_at', order_record.updated_at
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'message', SQLERRM,
      'order_id', order_id
    );
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION process_stripe_payment_success(uuid) IS 'Manually updates an order payment status to completed. Use this if Stripe webhooks fail to update the order status.';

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

-- Add a comment to the orders table
COMMENT ON TABLE orders IS 'Orders table for e-commerce with Stripe integration. Required environment variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET';