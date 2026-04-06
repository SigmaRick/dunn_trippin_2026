import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@14.18.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*', 
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS, GET',
}

serve(async (req) => {
  console.log('Stripe webhook request received:', {
    method: req.method, 
    url: req.url, 
    hasSignature: !!req.headers.get('stripe-signature'),
    headers: Object.fromEntries([...req.headers.entries()].map(([k, v]) => 
      [k, k === 'stripe-signature' ? (v ? 'present' : 'missing') : v]
    ))
  });

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS request with CORS headers');
    return new Response('ok', { headers: corsHeaders })
  }

  // For testing purposes, allow GET requests to check if the webhook is accessible
  if (req.method === 'GET') {
    console.log('Received GET request to webhook endpoint - this is for testing only');
    return new Response(
      JSON.stringify({ 
        status: 'webhook endpoint is accessible',
        message: 'This endpoint is for Stripe webhooks. It should be called by Stripe with POST requests.',
        timestamp: new Date().toISOString()
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }

  try {
    // Get the stripe signature from the request headers
    const signature = req.headers.get('stripe-signature')
    
    // For testing purposes, allow bypassing signature verification in development
    const bypassSignature = req.url.includes('bypass_signature=true') && 
                           Deno.env.get('SUPABASE_ENV') !== 'production';
    
    if (!signature && !bypassSignature) {
      console.error('Missing stripe-signature header');
      return new Response(JSON.stringify({ 
        error: 'Missing stripe-signature header',
        success: false
      }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // Get environment variables
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    const stripeWebhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    // Validate environment variables
    console.log('Environment variables check:', {
      hasStripeSecretKey: !!stripeSecretKey,
      hasStripeWebhookSecret: !!stripeWebhookSecret,
      hasSupabaseUrl: !!supabaseUrl,
      hasSupabaseServiceKey: !!supabaseServiceKey
    });
    
    if (!stripeSecretKey || !stripeWebhookSecret) {
      console.error('Missing Stripe environment variables')
      return new Response(
        JSON.stringify({ 
          error: 'Payment system configuration error', 
          details: 'Missing Stripe environment variables' 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase environment variables')
      return new Response(
        JSON.stringify({ 
          error: 'Database configuration error', 
          details: 'Missing Supabase environment variables' 
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
    })

    // Get the request body as text
    const payload = await req.text()

    // Log payload details for debugging (don't log the full payload for security)
    console.log(`Received webhook payload of length: ${payload.length} bytes, first 20 chars: ${payload.substring(0, 20)}...`);
    console.log(`Signature header: ${signature?.substring(0, 20)}...`);
    
    console.log('Verifying Stripe webhook signature');
    
    // Verify the webhook signature
    let event
    try {
      if (bypassSignature) {
        // For testing only - parse the payload directly without verification
        console.log('⚠️ BYPASSING SIGNATURE VERIFICATION - FOR TESTING ONLY');
        event = JSON.parse(payload);
        console.log('Parsed event without verification, type:', event.type);
      } else {
        // Normal production flow - verify the signature
        // Use raw buffer for signature verification
        try {
          // Create a crypto provider for async signature verification
          const cryptoProvider = Stripe.createSubtleCryptoProvider();
          
          // Use constructEventAsync with the crypto provider
          event = await stripe.webhooks.constructEventAsync(
            payload, 
            signature, 
            stripeWebhookSecret,
            undefined,
            cryptoProvider
          );
        } catch (verifyError) {
          console.error('Detailed signature verification error:', verifyError);
          console.log('Webhook secret length:', stripeWebhookSecret?.length);
          console.log('Payload starts with:', payload.substring(0, 30));
          throw verifyError; // Re-throw to be caught by outer catch block
        }
        
        console.log('Webhook signature verified successfully, event type:', event.type);
      }
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err.message}`)
      return new Response(
        JSON.stringify({ error: `Webhook signature verification failed: ${err.message}` }),
        {
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('Processing Stripe webhook event:', event.type);
    
    // Handle the event
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object;
        console.log(`PaymentIntent ${paymentIntent.id} succeeded`);
        console.log('Payment intent metadata:', paymentIntent.metadata);
        
        // Update order status in database
        if (paymentIntent.metadata?.order_id) {
          console.log(`Updating order ${paymentIntent.metadata.order_id} to completed status`);
          const { error } = await supabase
            .from('orders')
            .update({
              payment_status: 'completed',
              order_status: 'confirmed',
              updated_at: new Date().toISOString(),
              stripe_payment_intent_id: paymentIntent.id
            })
            .eq('id', paymentIntent.metadata.order_id)
          
          if (error) {
            console.error('Error updating order:', error)
          } else {
            console.log(`Order ${paymentIntent.metadata.order_id} updated to confirmed`)
          }
        }
        break
        
      case 'payment_intent.payment_failed':
        const failedPaymentIntent = event.data.object;
        console.log(`PaymentIntent ${failedPaymentIntent.id} failed`);
        
        // Update order status in database
        if (failedPaymentIntent.metadata?.order_id) {
          console.log(`Updating order ${failedPaymentIntent.metadata.order_id} to failed status`);
          const { error } = await supabase
            .from('orders')
            .update({
              payment_status: 'failed',
              updated_at: new Date().toISOString(),
              stripe_payment_intent_id: failedPaymentIntent.id
            })
            .eq('id', failedPaymentIntent.metadata.order_id)
          
          if (error) {
            console.error('Error updating order:', error)
          } else {
            console.log(`Order ${failedPaymentIntent.metadata.order_id} marked as failed`)
          }
        }
        break
        
      default:
        console.log(`Unhandled event type: ${event.type || 'unknown'}`)
    }

    // Return a response to acknowledge receipt of the event
    console.log('Webhook processing completed successfully');
    return new Response(
      JSON.stringify({ received: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Webhook error:', error, error.stack)
    console.error('Webhook error stack:', error.stack)
    
    return new Response(
      JSON.stringify({ 
        error: 'Webhook processing error', 
        message: error.message || 'Unknown error occurred',
        stack: Deno.env.get('SUPABASE_ENV') !== 'production' ? error.stack : undefined
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})