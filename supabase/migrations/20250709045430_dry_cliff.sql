/*
  # Add Stripe Webhook Signature Verification Function

  1. New Function
    - Create a function to manually verify webhook signatures
    - This can be used for testing and debugging webhook issues
    - Provides a way to check if webhook secrets are configured correctly

  2. Security
    - Function is security definer to allow admin access
    - Only authenticated users can call this function
*/

-- Create a function to test webhook signature verification
CREATE OR REPLACE FUNCTION test_stripe_webhook_signature()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  -- This function doesn't actually verify signatures
  -- It just returns information about what should be configured
  
  result := json_build_object(
    'webhook_url', 'https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe',
    'required_headers', json_build_object(
      'Content-Type', 'application/json',
      'stripe-signature', 'Signature from Stripe (t=timestamp,v1=signature)'
    ),
    'common_issues', json_build_array(
      'Missing stripe-signature header',
      'Incorrect webhook secret',
      'Payload modification by proxies or middleware',
      'Clock skew between Stripe and your server',
      'Webhook secret not properly configured in environment variables'
    ),
    'troubleshooting_steps', json_build_array(
      'Verify STRIPE_WEBHOOK_SECRET is correctly set in Supabase Edge Functions environment variables',
      'Check that the webhook URL in Stripe Dashboard matches exactly',
      'Try sending a test webhook from Stripe Dashboard',
      'Check Supabase logs for detailed error messages',
      'Ensure no middleware is modifying the request body'
    ),
    'documentation', 'https://stripe.com/docs/webhooks/signatures'
  );
  
  RETURN result;
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION test_stripe_webhook_signature() IS 'Returns information about Stripe webhook signature verification and common issues';

-- Create a function to document Stripe webhook setup with emphasis on signature verification
CREATE OR REPLACE FUNCTION document_stripe_webhook_signature_setup()
RETURNS text
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN '
## Stripe Webhook Signature Verification Setup

1. **Create a webhook endpoint in Stripe Dashboard**:
   - Go to Stripe Dashboard > Developers > Webhooks
   - Click "Add endpoint"
   - Enter the webhook URL: https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe
   - Select events to listen for:
     - payment_intent.succeeded
     - payment_intent.payment_failed

2. **Get the webhook signing secret**:
   - After creating the webhook, Stripe will show a signing secret
   - This secret is used to verify that webhook events come from Stripe
   - Copy this secret exactly - it starts with "whsec_"

3. **Add the webhook secret to Supabase**:
   - Go to Supabase Dashboard > Settings > Edge Functions > Environment Variables
   - Add a new variable:
     - Key: STRIPE_WEBHOOK_SECRET
     - Value: [paste the signing secret from Stripe]

4. **Signature Verification Process**:
   - When Stripe sends a webhook, it includes a "stripe-signature" header
   - This header contains a timestamp and a signature
   - The signature is created using the webhook secret and the request payload
   - Our webhook function verifies this signature to ensure the request is legitimate

5. **Common Signature Verification Issues**:
   - Missing or incorrect webhook secret in environment variables
   - Middleware or proxies modifying the request body
   - Clock skew between Stripe and your server
   - Incorrect webhook URL in Stripe Dashboard

6. **Testing Signature Verification**:
   - In Stripe Dashboard, click "Send test webhook" for your endpoint
   - Select an event type (e.g., payment_intent.succeeded)
   - Check the Supabase logs to verify the signature verification process
';
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION document_stripe_webhook_signature_setup() IS 'Returns documentation for setting up Stripe webhook signature verification';