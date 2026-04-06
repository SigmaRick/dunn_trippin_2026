import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { v4 as uuidv4 } from 'https://esm.sh/uuid@9.0.0'
import Stripe from 'npm:stripe@14.18.0'

// Add extensive logging to help debug the 405 Method Not Allowed error
console.log('create-payment-intent function loaded');

// Helper functions to safely convert and round numeric values
function safeRoundToCents(value: any): number {
  const num = Number(value)
  if (isNaN(num) || !isFinite(num)) {
    return 0
  }
  return Math.round(num * 100)
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface PaymentIntentRequest {
  amount: number; // Amount in cents
  currency: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
    imageUrl: string;
  }>;
  customerInfo: {
    email: string;
    name: string;
    phone?: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
}

serve(async (req) => {
  console.log('Request received:', {
    method: req.method,
    url: req.url,
    headers: Object.fromEntries(req.headers.entries())
  });

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS request with CORS headers');
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('Processing POST request for payment intent creation');
    const requestData: PaymentIntentRequest = await req.json()
    console.log('Request data received:', {
      amount: requestData.amount,
      currency: requestData.currency,
      itemCount: requestData.items?.length,
      customerEmail: requestData.customerInfo?.email,
      total: requestData.total
    });
    
    // Validate required fields
    if (!requestData.amount || !requestData.items || !requestData.customerInfo) {
      console.error('Missing required fields in request data');
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get Stripe secret key from environment variables
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    console.log('Stripe secret key available:', !!stripeSecretKey);

    // Enhanced error checking for environment variables
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY environment variable is missing')
      return new Response(
        JSON.stringify({ 
          error: 'Payment system configuration error: STRIPE_SECRET_KEY not configured. Please check your Supabase Edge Functions environment variables.',
          details: 'Missing STRIPE_SECRET_KEY environment variable'
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Validate Supabase environment variables
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    console.log('Supabase credentials available:', {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey
    });

    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Supabase environment variables are missing')
      return new Response(
        JSON.stringify({ 
          error: 'Database configuration error: Supabase credentials not properly configured.',
          details: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY'
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Initialize Supabase client
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Create a unique order ID for reference
    const orderId = uuidv4()
    
    console.log('Generated order ID:', orderId);
    
    // Initialize Stripe
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16', // Use the latest API version
      httpClient: Stripe.createFetchHttpClient(),
    })

    // Create a payment intent
    console.log('Creating Stripe payment intent with amount:', safeRoundToCents(requestData.total));
    const paymentIntent = await stripe.paymentIntents.create({
      amount: safeRoundToCents(requestData.total),
      currency: requestData.currency || 'usd',
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        order_id: orderId,
        customer_email: requestData.customerInfo.email,
        customer_name: requestData.customerInfo.name,
      },
      receipt_email: requestData.customerInfo.email,
      description: `Order #${orderId} - Dunn Trippin' Apparel`,
      shipping: requestData.shippingAddress ? { 
        name: requestData.customerInfo.name,
        address: {
          line1: requestData.shippingAddress.line1 || '',
          line2: requestData.shippingAddress.line2 || '',
          city: requestData.shippingAddress.city || '',
          state: requestData.shippingAddress.state || '',
          postal_code: requestData.shippingAddress.zip || '',
          country: requestData.shippingAddress.country || 'US'
        }
      } : undefined,
    });

    if (!paymentIntent.client_secret) {
      console.error('No client secret returned from Stripe');
      throw new Error('Failed to create payment intent: No client secret returned')
    }

    console.log('Payment intent created:', {
      id: paymentIntent.id,
      amount: paymentIntent.amount,
      orderId: orderId,
      hasClientSecret: !!paymentIntent.client_secret
    })

    // Save order to database
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({ 
        id: orderId,
        product_ids: requestData.items.map(item => item.productId),
        subtotal: requestData.subtotal,
        shipping_cost: requestData.shippingCost,
        tax_amount: requestData.taxAmount,
        total: requestData.total,
        customer_email: requestData.customerInfo.email,
        customer_name: requestData.customerInfo.name,
        customer_phone: requestData.customerInfo.phone,
        items: requestData.items,
        shipping_address: requestData.shippingAddress,
        billing_address: requestData.billingAddress,
        payment_status: 'pending',
        order_status: 'pending',
        transaction_id: paymentIntent.id,
        stripe_payment_intent_id: paymentIntent.id,
        created_at: new Date().toISOString(),
        stripe_payment_method: null,
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (orderError) {
      console.error('Database error:', orderError);
      // Continue anyway since we have the payment intent
      console.log('Continuing with payment intent despite database error');
    } else {
      console.log('Order saved successfully:', order);
    }

    // Return client secret and order ID to client
    console.log('Returning successful response with client secret and order ID');
    return new Response(
      JSON.stringify({
        success: true,
        clientSecret: paymentIntent.client_secret,
        orderId: orderId,
        paymentIntentId: paymentIntent.id
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Payment intent creation error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Failed to create payment intent',
        message: error.message || 'Unknown error occurred',
        details: 'Please try again or contact support if the problem persists'
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})