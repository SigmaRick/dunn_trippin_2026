import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingCart, Heart } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productAPI, Product } from '../lib/supabase';
import { useCart } from '../contexts/CartContext';

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const { addItem, isInCart, getCartItem, openCart } = useCart();

  // Force scroll to top on component mount and when product changes
  useEffect(() => {
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      if (document.documentElement) {
        document.documentElement.scrollTop = 0;
      }
      if (document.body) {
        document.body.scrollTop = 0;
      }
    };
    
    scrollToTop();
    
    // Additional scroll reset after a brief delay
    const timeoutId = setTimeout(scrollToTop, 100);
    
    return () => clearTimeout(timeoutId);
  }, [id]); // Reset scroll when product ID changes

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;

      console.log('ProductPage: Loading product with ID:', id);

      try {
        setLoading(true);
        const foundProduct = await productAPI.getById(id);
        console.log('ProductPage: Found product:', foundProduct);
        setProduct(foundProduct);
        
        if (foundProduct) {
          const related = await productAPI.getByGender(foundProduct.gender);
          const filteredRelated = related
            .filter(p => p.id !== foundProduct.id)
            .slice(0, 3);
          setRelatedProducts(filteredRelated);
          setSelectedSize(foundProduct.sizes[0] || '');
          setSelectedColor(foundProduct.colors?.[0] || 'Default');
        }
      } catch (err) {
        console.error('ProductPage: Error loading product:', err);
        setError('Failed to load product');
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Link
            to="/shop"
            className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h2>
          <Link
            to="/shop"
            className="text-teal-600 hover:text-teal-700 font-medium"
          >
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (change: number) => {
    setQuantity(Math.max(1, quantity + change));
  };

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Please select a size');
      return;
    }
    
    // Force scroll to top before adding to cart
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    const cartItem = {
      productId: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor || 'Default',
      imageUrl: getCurrentImageUrl()
    };

    // Add the item with the specified quantity in one call
    addItem(cartItem, quantity);

    // Automatically open the cart to show the newly added item with a small delay
    setTimeout(() => {
      // Force scroll to top again before opening cart
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      openCart();
    }, 500); // Small delay to let the success notification show first

    // Reset quantity to 1 after adding
    setQuantity(1);
    
    // Show success message and optionally open cart
    const colorText = selectedColor && selectedColor !== 'Default' ? ` in ${selectedColor}` : '';
    const message = `Added ${quantity} ${product.name} (${selectedSize})${colorText} to cart!`;
    
    // Create a custom notification instead of alert
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-all duration-300';
    notification.innerHTML = `
      <div class="flex items-center space-x-2">
        <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
        </svg>
        <span>${message}</span>
      </div>
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 3000);
  };

  // Check if current selection is in cart
  const currentSelectionInCart = selectedSize ? isInCart(product.id, selectedSize, selectedColor || 'Default') : false;
  const existingCartItem = selectedSize ? getCartItem(product.id, selectedSize, selectedColor || 'Default') : undefined;

  // Get the current image URL based on selected color
  const getCurrentImageUrl = () => {
    if (product.image_urls && product.image_urls[selectedColor]) {
      return product.image_urls[selectedColor];
    }
    // Fallback to original image_url or first available color
    if (product.image_urls) {
      const firstColor = Object.keys(product.image_urls)[0];
      if (firstColor) {
        return product.image_urls[firstColor];
      }
    }
    return product.image_url;
  };

  // Color mapping for display
  const getColorStyle = (color: string) => {
    const colorMap: { [key: string]: string } = {
      'Black': '#000000',
      'White': '#FFFFFF',
      'Red': '#DC2626',
      'Blue': '#2563EB',
      'Green': '#16A34A',
      'Yellow': '#EAB308',
      'Purple': '#9333EA',
      'Pink': '#EC4899',
      'Orange': '#EA580C',
      'Gray': '#6B7280',
      'Navy': '#1E3A8A',
      'Maroon': '#7F1D1D',
      'Default': '#6B7280'
    };
    return colorMap[color] || '#6B7280';
  };

  const isColorLight = (color: string) => {
    return ['White', 'Yellow'].includes(color);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-4 sm:py-6 lg:py-8 mobile-scroll gpu-accelerated mobile-page-reset transition-colors-fix">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center mb-4 sm:mb-6 lg:mb-8 animate-mobile-fade-in">
          <Link
            to="/shop"
            className="flex items-center text-teal-600 hover:text-teal-700 font-medium text-base sm:text-lg touch-target px-3 py-3 rounded-lg hover:bg-teal-50 transition-colors gpu-accelerated"
          >
            <ArrowLeft className="h-5 w-5 mr-3" />
            Back to Shop
          </Link>
        </div>

        {/* Product Details */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden mb-6 sm:mb-8 lg:mb-12 animate-mobile-fade-in gpu-accelerated transition-colors-fix" style={{ animationDelay: '0.2s' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-8">
            {/* Product Image */}
            <div className="aspect-square lg:aspect-auto relative">
              <img
                src={getCurrentImageUrl()}
                alt={product.name}
                className="w-full h-full object-cover lg:rounded-l-xl gpu-accelerated"
                loading="eager"
                decoding="async"
              />
              {/* Mobile-friendly zoom indicator */}
              <div className="lg:hidden absolute bottom-4 right-4 bg-black/60 text-white px-3 py-2 rounded-full text-xs font-medium">
                Tap to zoom
              </div>
            </div>

            {/* Product Info */}
            <div className="p-6 sm:p-8 lg:p-10 transition-colors-fix">
              <div className="mb-4">
                {product.is_best_seller && (
                  <span className="inline-block bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold px-4 py-2 rounded-full mb-6 animate-pulse">
                    Best Seller
                  </span>
                )}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 leading-tight mobile-text transition-colors-fix">
                  {product.name}
                </h1>
                <p className="text-3xl sm:text-4xl font-bold text-purple-600 dark:text-purple-400 mb-6 transition-colors-fix">
                  ${product.price.toFixed(2)}
                </p>
              </div>

              <div className="mb-8">
                <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 leading-relaxed mobile-text transition-colors-fix">
                  {product.description}
                </p>
              </div>

              {/* Color Selection - Only show if product has multiple colors */}
              {product.colors && product.colors.length > 1 && (
                <div className="mb-8">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 transition-colors-fix">Color</h3>
                  <div className="flex flex-wrap gap-3 sm:gap-4">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`flex items-center space-x-3 px-4 py-4 border-2 rounded-xl transition-all duration-200 touch-target gpu-accelerated ${
                          selectedColor === color
                            ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 scale-105 shadow-md'
                            : 'border-gray-300 text-gray-700 hover:border-teal-300 hover:bg-teal-50'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 ${
                            isColorLight(color) ? 'border-gray-300' : 'border-gray-200'
                          }`}
                          style={{ 
                            backgroundColor: getColorStyle(color),
                            boxShadow: isColorLight(color) ? 'inset 0 0 0 1px rgba(0,0,0,0.1)' : 'none'
                          }}
                        />
                        <span className="font-medium text-sm sm:text-base">{color}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selection */}
              <div className="mb-8">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 transition-colors-fix">Size</h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-4 px-4 border-2 rounded-xl text-sm sm:text-base font-semibold transition-all duration-200 touch-target gpu-accelerated ${
                        selectedSize === size
                          ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 scale-105 shadow-md'
                          : 'border-gray-300 text-gray-700 hover:border-teal-300 hover:bg-teal-50'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-8">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-4 transition-colors-fix">Quantity</h3>
                <div className="flex items-center space-x-4 sm:space-x-6">
                  <button
                    onClick={() => handleQuantityChange(-1)}
                    className="p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors touch-target gpu-accelerated text-gray-700 dark:text-gray-300"
                  >
                    <Minus className="h-5 w-5" />
                  </button>
                  <span className="text-xl sm:text-2xl font-semibold px-6 min-w-[4rem] text-center text-gray-900 dark:text-white">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(1)}
                    className="p-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors touch-target gpu-accelerated text-gray-700 dark:text-gray-300"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Add to Cart */}
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-8">
                <button
                  onClick={handleAddToCart}
                  disabled={!selectedSize}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-purple-500 text-white py-5 px-8 rounded-xl font-semibold hover:from-teal-600 hover:to-purple-600 transition-all duration-200 flex items-center justify-center text-lg sm:text-xl shadow-lg hover:shadow-xl transform hover:scale-105 touch-target disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none gpu-accelerated"
                >
                  <ShoppingCart className="h-6 w-6 mr-3" />
                  {currentSelectionInCart ? `Add ${quantity} More (${existingCartItem?.quantity || 0} in cart)` : `Add ${quantity} to Cart`}
                </button>
                <button className="sm:w-auto w-full p-5 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-center touch-target gpu-accelerated">
                  <Heart className="h-6 w-6 text-gray-600" />
                  <span className="ml-2 sm:hidden">Save</span>
                </button>
              </div>

              {/* Product Details */}
              <div className="pt-8 border-t border-gray-200 dark:border-gray-700 transition-colors-fix">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-6 transition-colors-fix">Product Details</h3>
                <ul className="space-y-3 text-base text-gray-600 dark:text-gray-300 mobile-text transition-colors-fix">
                  <li>• Gender: {product.gender}</li>
                  <li>• Category: {product.category}</li>
                  <li>• Available sizes: {product.sizes.join(', ')}</li>
                  <li>• Premium quality materials</li>
                  <li>• Machine washable</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="animate-mobile-fade-in" style={{ animationDelay: '0.4s' }}>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6 sm:mb-8 px-2 sm:px-0 mobile-text transition-colors-fix">
              Related Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 px-2 sm:px-0 gpu-accelerated">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  showCollectionBadges={true}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;