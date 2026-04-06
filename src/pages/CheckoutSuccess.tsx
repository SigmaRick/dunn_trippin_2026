import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, ShoppingBag, Home, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';

const CheckoutSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const { clearCart } = useCart();

  useEffect(() => {
    // Force scroll to top
    window.scrollTo(0, 0);
    
    // Log the URL parameters for debugging
    console.log('CheckoutSuccess: URL parameters', {
      orderId: searchParams.get('order_id'),
      paymentIntent: searchParams.get('payment_intent'),
      paymentIntentClientSecret: searchParams.get('payment_intent_client_secret'),
      redirectStatus: searchParams.get('redirect_status')
    });
    
    const updateOrder = async () => {
      try {
        setLoading(true);
        const orderId = searchParams.get('order_id');
        const paymentIntentId = searchParams.get('payment_intent');
        const paymentIntentClientSecret = searchParams.get('payment_intent_client_secret');
        const paymentStatus = searchParams.get('redirect_status');
        
        if (!orderId) {
          setError('No order ID found in URL');
          setLoading(false);
          return;
        }
        
        console.log('Processing checkout success for order:', orderId, {
          hasPaymentIntent: !!paymentIntentId,
          hasClientSecret: !!paymentIntentClientSecret,
          paymentStatus
        });
        
        // Fetch the order details first
        const { data: orderData, error: fetchError } = await supabase
          .from('orders')
          .select('*')
          .eq('id', orderId)
          .single();
          
        if (fetchError) {
          console.error('Error fetching order:', fetchError);
          setError('Failed to fetch order details');
          setLoading(false);
          return;
        }
        
        console.log('Order fetched successfully:', orderData);
        
        // If payment is already completed, just show the order
        if (orderData.payment_status === 'completed') {
          console.log('Order already marked as completed:', orderData.id);
          setOrderDetails(orderData);
          clearCart();
          setLoading(false);
          return;
        }
        
        // If we have a payment intent ID and the payment status is "succeeded" or "requires_capture"
        if (paymentIntentId && (paymentStatus === 'succeeded' || paymentStatus === 'requires_capture')) {
          console.log('Payment succeeded, updating order status for:', orderId);
          try {
            console.log('Updating order payment status to completed for order:', orderId);
            
            // Update order with payment information
            const { data: updatedOrder, error: updateError } = await supabase
              .from('orders')
              .update({ 
                payment_status: 'completed',
                order_status: 'confirmed',
                stripe_payment_intent_id: paymentIntentId,
                updated_at: new Date().toISOString()
              })
              .eq('id', orderId)
              .select()
              .single();
            
            if (updateError) {
              console.error('Error updating order:', updateError);
              setError('Failed to update order status');
              
              // Try to manually trigger the webhook for this order
              try {
                console.log('Attempting to manually process payment success for order:', orderId);
                const { data: manualUpdateResult } = await supabase
                  .rpc('process_stripe_payment_success', { order_id: orderId });
                
                console.log('Manual payment processing result:', manualUpdateResult);
                
                // Fetch the updated order
                const { data: refreshedOrder } = await supabase
                  .from('orders')
                  .select('*')
                  .eq('id', orderId)
                  .single();
                  
                if (refreshedOrder) {
                  console.log('Order refreshed after manual update:', refreshedOrder);
                  setOrderDetails(refreshedOrder);
                } else {
                  // Still show the original order even if update fails
                  setOrderDetails(orderData);
                }
              } catch (manualError) {
                console.error('Error in manual payment processing:', manualError);
                // Still show the original order even if manual update fails
                setOrderDetails(orderData);
              }
            } else {
              console.log('Order updated successfully:', updatedOrder);
              setOrderDetails(updatedOrder);
            }
            
            // Clear the cart after successful payment
            clearCart();
          } catch (err) {
            console.error('Error processing payment confirmation:', err);
            setError('An error occurred while confirming your payment');
            
            // Try to manually update the order status
            try {
              console.log('Attempting to manually update order status after error');
              const { data: manualUpdateResult } = await supabase
                .rpc('process_stripe_payment_success', { order_id: orderId });
              
              console.log('Manual update result:', manualUpdateResult);
              
              // Fetch the updated order
              const { data: refreshedOrder } = await supabase
                .from('orders')
                .select('*')
                .eq('id', orderId)
                .single();
                
              if (refreshedOrder) {
                setOrderDetails(refreshedOrder);
              } else {
                // Still show the original order
                setOrderDetails(orderData);
              }
            } catch (manualError) {
              console.error('Manual update failed:', manualError);
              // Still show the original order
              setOrderDetails(orderData);
            }
          }
        } else {
          // No payment intent info or payment not succeeded, just show the order
          console.log('No payment intent or payment not succeeded, showing order as-is');
          setOrderDetails(orderData);
          clearCart();
        }
      } catch (err) {
        console.error('Error in checkout success:', err);
        setError('An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    
    updateOrder();
  }, [searchParams, clearCart]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center transition-colors-fix">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 transition-colors-fix">Processing your order...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors-fix">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center transition-colors-fix">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mb-6">
              <svg className="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 transition-colors-fix">
              Something went wrong
            </h1>
            
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 transition-colors-fix">
              {error}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/checkout')}
                className="bg-teal-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-teal-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/')}
                className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 transition-colors-fix">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center transition-colors-fix">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full mb-6">
            {orderDetails?.payment_status === 'completed' ? (
              <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
            ) : (
              <div className="h-8 w-8 text-yellow-600 dark:text-yellow-400">⚠️</div>
            )}
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 transition-colors-fix">
            {orderDetails?.payment_status === 'completed' 
              ? 'Order Confirmed!' 
              : 'Order Received'}
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-6 transition-colors-fix">
            {orderDetails?.payment_status === 'completed'
              ? 'Thank you for your purchase. Your order has been successfully processed.'
              : 'Thank you for your order. We are currently processing your payment.'}
          </p>
          
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 mb-8 transition-colors-fix">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 transition-colors-fix">Order Number</p>
            <p className="text-lg font-mono font-semibold text-gray-900 dark:text-white transition-colors-fix">
              {searchParams.get('order_id') || 'N/A'}
            </p>
            {orderDetails?.stripe_payment_intent_id && (
              <div className="mt-2">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1 transition-colors-fix">Payment ID</p>
                <p className="text-sm font-mono font-medium text-gray-900 dark:text-white transition-colors-fix">
                  {orderDetails.stripe_payment_intent_id}
                </p>
              </div>
            )}
            
            {orderDetails && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600 transition-colors-fix">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="text-left">
                    <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors-fix">Order Total</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white transition-colors-fix">
                      ${orderDetails.total?.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors-fix">
                      Payment Status: <span className={`font-medium ${
                        orderDetails.payment_status === 'completed' ? 'text-green-600 dark:text-green-400' : 
                        orderDetails.payment_status === 'pending' ? 'text-yellow-600 dark:text-yellow-400' :
                        'text-red-600 dark:text-red-400'
                      }`}>
                        {orderDetails.payment_status.charAt(0).toUpperCase() + orderDetails.payment_status.slice(1)}
                      </span>
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors-fix">Order Date</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white transition-colors-fix">
                      {new Date(orderDetails.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-8 transition-colors-fix">
            {orderDetails?.payment_status === 'completed'
              ? 'You will receive an email confirmation shortly with your order details and tracking information.'
              : 'You will receive an email confirmation once your payment has been processed.'}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="bg-gradient-to-r from-teal-500 to-purple-500 text-white px-8 py-3 rounded-lg font-semibold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center"
            >
              <ShoppingBag className="h-5 w-5 mr-2" />
              Continue Shopping
            </Link>
            <Link
              to="/"
              className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center justify-center"
            >
              <Home className="h-5 w-5 mr-2" />
              Back to Home
            </Link>
          </div>
          
          {/* Order Tracking Info */}
          <div className={`mt-12 ${
            orderDetails?.payment_status === 'completed' 
              ? 'bg-blue-50 dark:bg-blue-900/20' 
              : 'bg-yellow-50 dark:bg-yellow-900/20'
          } rounded-lg p-6 text-left transition-colors-fix`}>
            <h3 className={`text-lg font-semibold ${
              orderDetails?.payment_status === 'completed'
                ? 'text-blue-800 dark:text-blue-300'
                : 'text-yellow-800 dark:text-yellow-300'
            } mb-4 transition-colors-fix`}>
              {orderDetails?.payment_status === 'completed' ? 'What\'s Next?' : 'Payment Status'}
            </h3>
            
            {orderDetails?.payment_status === 'completed' ? (
              <>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-blue-200 dark:bg-blue-700 flex items-center justify-center mr-3 mt-0.5">
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-300">1</span>
                    </div>
                    <p className="text-blue-700 dark:text-blue-300 transition-colors-fix">
                      Your order is being processed by our team
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-blue-200 dark:bg-blue-700 flex items-center justify-center mr-3 mt-0.5">
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-300">2</span>
                    </div>
                    <p className="text-blue-700 dark:text-blue-300 transition-colors-fix">
                      You'll receive a confirmation email with order details
                    </p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 rounded-full bg-blue-200 dark:bg-blue-700 flex items-center justify-center mr-3 mt-0.5">
                      <span className="text-xs font-bold text-blue-800 dark:text-blue-300">3</span>
                    </div>
                    <p className="text-blue-700 dark:text-blue-300 transition-colors-fix">
                      We'll send tracking information once your order ships
                    </p>
                  </li>
                </ul>
              </>
            ) : (
              <>
                <div className="bg-white dark:bg-gray-800 rounded-lg p-4 mb-4">
                  <p className="text-yellow-700 dark:text-yellow-300 mb-2">
                    Your payment is currently being processed. This may take a few moments to complete.
                  </p>
                  <p className="text-yellow-700 dark:text-yellow-300">
                    If your payment was successful, the status will update automatically. You can also check your email for confirmation.
                  </p>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Order ID: {searchParams.get('order_id')}
                </p>
                {orderDetails?.stripe_payment_intent_id && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    Payment ID: {orderDetails.stripe_payment_intent_id}
                  </p>
                )}
              </>
            )}
            
            <div className="mt-6 text-center">
              <Link
                to="/contact"
                className={`inline-flex items-center ${
                  orderDetails?.payment_status === 'completed'
                    ? 'text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300'
                    : 'text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-300'
                } font-medium`}
              >
                Need help with your order?
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSuccess;