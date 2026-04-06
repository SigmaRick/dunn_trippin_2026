import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Product } from '../lib/supabase';

interface ProductCardProps {
  product: Product;
  showCollectionBadges?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, showCollectionBadges = true }) => {
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || 'Default');
  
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
    <div className="h-full">
      <Link 
        to={`/product/${product.id}`} 
        onClick={() => window.scrollTo(0, 0)}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-md h-full flex flex-col overflow-hidden hover:shadow-lg transition-all duration-200 transform hover:scale-105 block transition-colors-fix"
      >
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden">
          <img
            src={getCurrentImageUrl()}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {showCollectionBadges && product.is_best_seller && (
              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm z-10 whitespace-nowrap">
                Best Seller
              </span>
            )}
            {showCollectionBadges && product.is_recovery && (
              <span className="bg-teal-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm z-10 whitespace-nowrap">
                Recovery
              </span>
            )}
            {showCollectionBadges && product.is_eccentric && (
              <span className="bg-purple-500 text-white text-xs font-bold px-2 py-1 rounded-md shadow-sm z-10 whitespace-nowrap">
                Eccentric
              </span>
            )}
          </div>
        </div>
        
        {/* Product Info */}
        <div className="p-4 flex flex-col flex-grow transition-colors-fix">
          <div className="mb-1">
            <span className="text-xs text-gray-500 dark:text-gray-400 transition-colors-fix">
              {product.gender} • {product.category}
            </span>
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 transition-colors-fix">
            {product.name}
          </h3>
          
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2 flex-grow transition-colors-fix">
            {product.description}
          </p>
          
          {/* Color Display - Show all available colors */}
          {product.colors && product.colors.length > 0 && (
            <div className="mb-3">
              <div className="flex items-center mb-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mr-2">
                  Colors:
                </span>
                <span className="text-xs text-gray-600 dark:text-gray-300">
                  {product.colors.length} available
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(color);
                    }}
                    className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${
                      selectedColor === color 
                        ? 'ring-2 ring-teal-500 ring-offset-1 scale-110' 
                        : 'hover:scale-105'
                    } ${isColorLight(color) ? 'border-gray-300' : 'border-gray-200'}`}
                    style={{ 
                      backgroundColor: getColorStyle(color),
                      boxShadow: isColorLight(color) ? 'inset 0 0 0 1px rgba(0,0,0,0.1)' : 'none'
                    }}
                    title={color}
                    aria-label={`Select ${color} color`}
                  />
                ))}
              </div>
              {selectedColor && (
                <div className="mt-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Selected: <span className="font-medium text-gray-700 dark:text-gray-300">{selectedColor}</span>
                  </span>
                </div>
              )}
            </div>
          )}
          
          {/* Price and CTA */}
          <div className="mt-auto pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-xl font-bold text-purple-600 dark:text-purple-400 transition-colors-fix">
              ${product.price.toFixed(2)}
            </div>
            
            <div className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center justify-center gap-1 touch-target transition-colors-fix">
              <span>View</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;