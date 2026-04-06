import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag, Trash2, ArrowRight, Shield, Truck, ChevronDown, ChevronUp, DollarSign } from 'lucide-react';
import { useCart } from '../contexts/CartContext';

const CartDrawer: React.FC = () => {
  const { items, updateQuantity, removeItem, getTotalPrice, clearCart, isCartOpen, closeCart } = useCart();
  const [showItems, setShowItems] = useState(true);
  
  // Force scroll to top when cart opens
  useEffect(() => {
    if (isCartOpen) {
      // Reset scroll position of the cart content
      const cartContent = document.querySelector('.cart-content');
      if (cartContent) {
        cartContent.scrollTop = 0;
      }
      
      // Force page to top
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [isCartOpen]);

  const handleQuantityChange = (productId: string, size: string, color: string, newQuantity: number) => {
    updateQuantity(productId, size, color, newQuantity);
  };

  const handleRemoveItem = (productId: string, size: string, color: string) => {
    removeItem(productId, size, color);
  };

  const subtotal = getTotalPrice();
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const tax = subtotal * 0.07;
  const total = subtotal + shipping + tax;

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={closeCart}
      />
      
      {/* Cart Drawer */}
      <div className="fixed right-0 top-0 h-full w-full sm:w-[400px] max-w-full bg-white dark:bg-gray-900 shadow-2xl z-50 transform transition-all duration-300 ease-out flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-600 to-purple-600 text-white p-4 safe-area-inset-top">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center">
              <ShoppingBag className="h-5 w-5 mr-2" />
              <h2 className="text-lg font-bold">Your Cart ({items.length})</h2>
            </div>
            <button
              onClick={closeCart}
              className="p-2 rounded-full hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          {/* Order Summary - Always visible at the top */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 mb-3">
            <div className="flex justify-between items-center text-sm mb-1">
              <span>Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div> 
            <div className="flex justify-between items-center text-sm mb-1">
              <span>Shipping</span>
              <span className="font-semibold">
                {shipping === 0 ? (
                  <span className="text-green-300">Free</span>
                ) : (
                  `$${shipping.toFixed(2)}`
                )}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm mb-2">
              <span>Tax</span>
              <span className="font-semibold">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-base font-bold pt-2 border-t border-white/20">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          
          {/* Checkout Button - Prominently positioned at the top */}
          <Link
            to="/checkout"
            onClick={closeCart}
            className="w-full bg-white text-purple-700 py-3 px-4 rounded-lg font-bold hover:bg-gray-100 transition-colors flex items-center justify-center shadow-md"
          >
            <DollarSign className="h-4 w-4 mr-2" />
            Checkout Now
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
        </div>

        {/* Free Shipping Progress */}
        {subtotal < 50 && subtotal > 0 && (
          <div className="px-4 py-3 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 border-b border-green-100">
            <div className="flex items-center">
              <Truck className="h-4 w-4 text-green-600 mr-2 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-medium text-green-800">
                  Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                </p>
                <div className="w-full bg-green-200 rounded-full h-1.5 mt-1">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-teal-500 h-1.5 rounded-full"
                    style={{ width: `${Math.min((subtotal / 50) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty Cart State */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-full mb-4">
              <ShoppingBag className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your cart is empty</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Add some items to get started
            </p>
            <Link
              to="/shop"
              onClick={closeCart}
              className="bg-gradient-to-r from-teal-500 to-purple-500 text-white px-6 py-3 rounded-lg font-medium hover:from-teal-600 hover:to-purple-600 transition-all duration-200"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Cart Items Toggle */}
            <div className="border-b border-gray-200 dark:border-gray-700 p-3">
              <button 
                onClick={() => setShowItems(!showItems)}
                className="w-full flex items-center justify-between text-gray-900 dark:text-white font-medium p-1"
              >
                <span className="flex items-center">
                  <ShoppingBag className="h-4 w-4 mr-2 text-purple-500" />
                  Cart Items ({items.length})
                </span>
                {showItems ? (
                  <ChevronUp className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                )}
              </button>
            </div>

            {/* Cart Items - Scrollable */}
            <div className={`flex-1 overflow-y-auto p-3 cart-content ${showItems ? 'block' : 'hidden'}`}>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.size}-${item.color}`} className="group">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-3 hover:shadow-md transition-all duration-200 border border-gray-200 dark:border-gray-700">
                      <div className="flex items-start space-x-3">
                        {/* Product Image */}
                        <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0 border border-gray-200">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate pr-2">
                              {item.name}
                            </h3>
                            <button
                              onClick={() => handleRemoveItem(item.productId, item.size, item.color)}
                              className="text-gray-400 hover:text-red-500 p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-2">
                            <span className="mr-2">Size: {item.size}</span>
                            <span>Color: {item.color}</span>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                            
                            {/* Quantity Controls */}
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => handleQuantityChange(item.productId, item.size, item.color, item.quantity - 1)}
                                className="p-1 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-sm font-medium px-2 min-w-[1.5rem] text-center text-gray-900 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => handleQuantityChange(item.productId, item.size, item.color, item.quantity + 1)}
                                className="p-1 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Clear Cart Button */}
              <button
                onClick={clearCart}
                className="w-full mt-4 text-sm text-red-600 hover:text-red-700 py-3 px-4 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                Clear Cart
              </button>
              
              {/* Continue Shopping Button - Moved directly under Clear Cart */}
              <Link
                to="/shop"
                onClick={closeCart}
                className="w-full mt-3 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 py-3 px-4 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-center block"
              >
                Continue Shopping
              </Link>
            </div>
            
            {/* Trust Badges */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 safe-area-inset-bottom">
              {/* Trust Badges */}
              <div className="mt-3 flex items-center justify-center space-x-4 text-xs text-gray-500">
                <div className="flex items-center">
                  <Shield className="h-3 w-3 mr-1" />
                  <span>Secure</span>
                </div>
                <div className="w-px h-3 bg-gray-300"></div>
                <div className="flex items-center">
                  <Truck className="h-3 w-3 mr-1" />
                  <span>Fast Shipping</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default CartDrawer;