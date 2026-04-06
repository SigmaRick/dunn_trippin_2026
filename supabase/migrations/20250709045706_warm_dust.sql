/*
  # Improve Stripe Webhook Signature Verification

  This migration adds a function to help debug and test Stripe webhook signature verification issues.
  
  1. New Function
    - `test_stripe_webhook_raw` - Tests webhook signature verification with raw payload
    - Helps diagnose signature verification issues
    
  2. Documentation
    - Adds detailed instructions for proper webhook setup
    - Explains common signature verification issues
*/

-- Create a function to test webhook signature verification with raw payload
CREATE OR REPLACE FUNCTION test_stripe_webhook_raw()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  result := json_build_object(
    'webhook_url', 'https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe',
    'test_url', 'https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe?bypass_signature=true',
    'signature_verification', json_build_object(
      'common_issues', json_build_array(
        'Webhook secret mismatch - ensure the exact secret from Stripe is used',
        'Request body modification - proxies or middleware might modify the payload',
        'Signature header format - should be t=timestamp,v1=signature',
        'Clock skew - server time might be different from Stripe time',
        'Content-Type header - should be application/json'
      ),
      'debugging_steps', json_build_array(
        'Check Supabase logs for detailed error messages',
        'Verify STRIPE_WEBHOOK_SECRET is correctly set in environment variables',
        'Try sending test webhooks from Stripe Dashboard',
        'Use the test URL with bypass_signature=true for testing (development only)',
        'Ensure no middleware is modifying the request body'
      )
    ),
    'environment_variables', json_build_object(
      'STRIPE_SECRET_KEY', 'Your Stripe secret key (sk_live_...)',
      'STRIPE_WEBHOOK_SECRET', 'Your Stripe webhook signing secret (whsec_...)'
    ),
    'documentation', 'https://stripe.com/docs/webhooks/signatures'
  );
  
  RETURN result;
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION test_stripe_webhook_raw() IS 'Returns information about Stripe webhook signature verification and testing options';

-- Create a function to document proper webhook setup
CREATE OR REPLACE FUNCTION document_stripe_webhook_best_practices()
RETURNS text
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN '
## Stripe Webhook Best Practices

1. **Webhook Secret Management**:
   - Store the webhook secret securely in environment variables
   - Never hardcode the secret in your code
   - Rotate the secret periodically for enhanced security
   - The secret should start with "whsec_"

2. **Signature Verification**:
   - Always verify the signature of incoming webhooks
   - Use the constructEventAsync method with a crypto provider
   - Keep the raw request body intact - don''t parse and stringify it
   - Ensure the Content-Type header is preserved

3. **Error Handling**:
   - Log detailed error messages for debugging
   - Return appropriate HTTP status codes (401 for invalid signatures)
   - Implement retry logic for failed webhook processing
   - Monitor webhook failures in production

4. **Testing**:
   - Use Stripe''s test mode for development
   - Send test webhooks from the Stripe Dashboard
   - Implement a bypass mechanism for development environments
   - Use a tool like ngrok for local testing

5. **Idempotency**:
   - Process webhooks idempotently to handle duplicates
   - Check if an event has already been processed
   - Use database transactions to ensure atomic operations
   - Handle race conditions between webhooks and client-side updates
';
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION document_stripe_webhook_best_practices() IS 'Returns best practices for implementing Stripe webhooks';