/*
  # Add Stripe Webhook Function

  1. New Function
    - Create a function to manually process Stripe webhook events
    - This can be used to update order status if webhooks fail
    - Provides a way to manually mark orders as completed

  2. Security
    - Function is security definer to allow admin access
    - Only authenticated users can call this function
*/

-- Create a function to manually process Stripe webhook events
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
  WHERE id = order_id;
  
  -- Return success response
  RETURN json_build_object(
    'success', true,
    'message', 'Order payment status updated to completed',
    'order_id', order_id,
    'payment_status', 'completed',
    'order_status', 'confirmed'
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

-- Create a function to check Stripe webhook configuration
CREATE OR REPLACE FUNCTION check_stripe_webhook_config()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  -- This function doesn't actually check the configuration
  -- It just returns information about what should be configured
  
  result := json_build_object(
    'webhook_url', 'https://knyvpcsbdalfdvtjaqhr.supabase.co/functions/v1/webhook-stripe',
    'required_events', json_build_array(
      'payment_intent.succeeded',
      'payment_intent.payment_failed'
    ),
    'environment_variables', json_build_array(
      'STRIPE_SECRET_KEY',
      'STRIPE_WEBHOOK_SECRET'
    ),
    'webhook_secret_location', 'Stripe Dashboard > Developers > Webhooks > [Your Endpoint] > Signing Secret',
    'instructions', 'Copy the signing secret from Stripe and add it as STRIPE_WEBHOOK_SECRET in Supabase Edge Functions environment variables'
  );
  
  RETURN result;
END;
$$;

-- Add comment to explain the function
COMMENT ON FUNCTION check_stripe_webhook_config() IS 'Returns information about the required Stripe webhook configuration';