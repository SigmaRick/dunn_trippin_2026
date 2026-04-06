import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { productAPI, Product } from '../lib/supabase';

interface Filters {
  gender: string;
  category: string;
  priceRange: [number, number];
  sizes: string[];
  colors: string[];
  sortBy: string;
}

const genders = ['All', 'Men', 'Women', 'Children'];
const categories = ['All', 'Shirts', 'Pants', 'Shoes', 'Accessories'];
const allSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const allColors = ['Black', 'White', 'Gray', 'Navy', 'Red', 'Blue', 'Green'];
const sortByOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name A-Z' },
  { value: 'best-seller', label: 'Best Sellers' },
  { value: 'recovery', label: 'Recovery Collection' },
  { value: 'eccentric', label: 'Eccentric Collection' }
];

const ShopPage: React.FC = () => {
  const location = useLocation();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState<Filters>({
    gender: '',
    category: '',
    priceRange: [0, 1000],
    sizes: [],
    colors: [],
    sortBy: 'newest'
  });

  // Parse URL parameters for initial filters
  const urlParams = new URLSearchParams(location.search);
  const collectionFilter = urlParams.get('collectionFilter');

  // Apply collection filter from URL when component mounts or URL changes
  useEffect(() => {
    console.log('URL collection filter changed to:', collectionFilter);
    if (collectionFilter) {
      let newSortBy = 'newest';
      
      switch (collectionFilter) {
        case 'best-seller':
          newSortBy = 'best-seller';
          break;
        case 'recovery':
          newSortBy = 'recovery';
          break;
        case 'eccentric':
          newSortBy = 'eccentric';
          break;
        case 'all':
          newSortBy = 'newest';
          break;
      }
      
      console.log('Setting sortBy to:', newSortBy, 'based on collectionFilter:', collectionFilter);
      setFilters(prev => ({ ...prev, sortBy: newSortBy }));
    }
  }, [collectionFilter]);

  const handleFilterChange = (key: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      gender: '',
      category: '',
      priceRange: [0, 1000],
      sizes: [],
      colors: [],
      sortBy: 'newest'
    });
    setSearchTerm('');
  };

  // Apply collection filter from URL when component mounts or URL changes
  useEffect(() => {
    if (collectionFilter) {
      console.log('Applying collection filter from URL parameter:', collectionFilter);
      switch (collectionFilter) {
        case 'best-seller':
          setFilters(prev => ({ ...prev, sortBy: 'best-seller' }));
          break;
        case 'recovery':
          setFilters(prev => ({ ...prev, sortBy: 'recovery' }));
          break;
        case 'eccentric':
          setFilters(prev => ({ ...prev, sortBy: 'eccentric' }));
          break;
        case 'all':
          setFilters(prev => ({ ...prev, sortBy: 'newest' }));
          break;
        default:
          setFilters(prev => ({ ...prev, sortBy: 'newest' }));
      }
    }
  }, [collectionFilter]);

  // Fetch and filter products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        
        console.log('Fetching products with filters:', {
          sortBy: filters.sortBy,
          collectionFilter,
          searchTerm: searchTerm ? 'present' : 'none'
        });
        
        let products: Product[];
        
        // Store the current filter for debugging
        const currentSortBy = filters.sortBy;
        console.log('Current filter sortBy:', currentSortBy);
        
        if (searchTerm) {
          // If there's a search term, get all products and filter client-side for text search
          const allProducts = await productAPI.getAll();
          products = allProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.category.toLowerCase().includes(searchTerm.toLowerCase())
          );
        } else {
          // Otherwise use server-side filtering
          try {
            console.log('Using server-side filtering with sortBy:', currentSortBy);
            products = await productAPI.filter(filters);
            console.log(`Server-side filtered products for ${filters.sortBy}:`, products.length);
            
            // Log the breakdown of products by collection
            console.log('Products breakdown:', {
              bestSellers: products.filter(p => p.is_best_seller).length,
              recovery: products.filter(p => p.is_recovery).length,
              eccentric: products.filter(p => p.is_eccentric).length
            });
          } catch (error) {
            console.error('Error filtering products:', error);
            products = await productAPI.getAll(); // Fallback to all products
          }
        }

        // Apply additional client-side filters for sizes and colors
        if (filters.sizes.length > 0) {
          products = products.filter(product =>
            product.sizes.some(size => filters.sizes.includes(size))
          );
        }

        if (filters.colors.length > 0) {
          products = products.filter(product =>
            product.colors?.some(color => filters.colors.includes(color))
          );
        }

        // Double-check collection filtering to ensure it works
        if (currentSortBy === 'best-seller' && products.some(p => !p.is_best_seller)) {
          console.log('Applying additional client-side filter for best sellers');
          products = products.filter(p => p.is_best_seller === true);
        } 
        else if (currentSortBy === 'recovery' && products.some(p => !p.is_recovery)) {
          console.log('Applying additional client-side filter for recovery products');
          products = products.filter(p => p.is_recovery === true);
        } 
        else if (currentSortBy === 'eccentric' && products.some(p => !p.is_eccentric)) {
          console.log('Applying additional client-side filter for eccentric products');
          products = products.filter(p => p.is_eccentric === true);
        }

        // Final verification log
        console.log('Final filtered products:', {
          total: products.length,
          bestSellers: products.filter(p => p.is_best_seller).length,
          recovery: products.filter(p => p.is_recovery).length,
          eccentric: products.filter(p => p.is_eccentric).length
        });

        // Apply collection filter again client-side to ensure it works
        if (currentSortBy === 'best-seller') {
          products = products.filter(product => product.is_best_seller);
          console.log('Client-side filtered for best sellers, found:', products.length);
        } else if (currentSortBy === 'recovery') {
          products = products.filter(product => product.is_recovery === true);
          console.log('Client-side filtered for recovery products, found:', products.length);
        } else if (currentSortBy === 'eccentric') {
          products = products.filter(product => product.is_eccentric === true);
          console.log('Client-side filtered for eccentric products, found:', products.length); 
        } else if (collectionFilter === 'all' || filters.sortBy === 'newest') {
          // Don't filter - show all products
          console.log('Showing all products, total:', products.length);
        }

        setProducts(products);
        setFilteredProducts(products);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch products');
      } finally { 
        console.log('Final filter state:', filters);
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, [searchTerm, filters, collectionFilter]);
  
  // Force scroll to top on component mount
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors-fix">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-colors-fix">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white transition-colors-fix">Shop</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1 transition-colors-fix">
                Discover our collection of premium athletic wear
              </p>
            </div>
            
            {/* Search and Filter Controls */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors-fix"
                />
              </div>
              
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-gray-700 text-white rounded-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors"
              >
                <Filter className="w-5 h-5" />
                Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="w-80 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-fit transition-colors-fix">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-6">
                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors-fix"
                    data-collection-filter={collectionFilter || ''}
                  >
                    {sortByOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>

                {/* Gender Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Gender
                  </label>
                  <select
                    value={filters.gender}
                    onChange={(e) => handleFilterChange('gender', e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors-fix"
                  >
                    {genders.map(gender => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </div>

                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors-fix"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
                  </label>
                  <div className="space-y-2">
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={filters.priceRange[0]}
                      onChange={(e) => handleFilterChange('priceRange', [parseInt(e.target.value), filters.priceRange[1]])}
                      className="w-full"
                    />
                    <input
                      type="range"
                      min="0"
                      max="1000"
                      value={filters.priceRange[1]}
                      onChange={(e) => handleFilterChange('priceRange', [filters.priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                  </div>
                </div>

                {/* Sizes */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sizes
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {allSizes.map((size) => (
                      <label key={size} className="flex items-center cursor-pointer text-gray-700 dark:text-gray-300">
                        <input
                          type="checkbox"
                          checked={filters.sizes.includes(size)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleFilterChange('sizes', [...filters.sizes, size]);
                            } else {
                              handleFilterChange('sizes', filters.sizes.filter(s => s !== size));
                            }
                          }}
                          className="mr-1 accent-teal-600"
                        />
                        <span className="text-sm">{size}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Colors
                  </label>
                  <div className="space-y-2">
                    {allColors.map((color) => (
                      <label key={color} className="flex items-center cursor-pointer text-gray-700 dark:text-gray-300">
                        <input
                          type="checkbox"
                          checked={filters.colors.includes(color)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              handleFilterChange('colors', [...filters.colors, color]);
                            } else {
                              handleFilterChange('colors', filters.colors.filter(c => c !== color));
                            }
                          }}
                          className="mr-2 accent-teal-600"
                        />
                        {color}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600 dark:text-gray-300">
                {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
              </p>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No products found matching your criteria.</p>
                <button
                  onClick={() => clearFilters()}
                  className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6">
                {filteredProducts.map((product) => {
                  return (
                    <ProductCard 
                      key={product.id} 
                      product={product} 
                      showCollectionBadges={true}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;