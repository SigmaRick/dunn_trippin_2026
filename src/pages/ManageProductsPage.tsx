import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit, Trash2, Search, Filter, RefreshCw, Package, DollarSign, Star, Eye, Grid, List, Upload } from 'lucide-react';
import { productAPI, authAPI, Product } from '../lib/supabase';

const ManageProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [genderFilter, setGenderFilter] = useState('all');
  const [collectionFilter, setCollectionFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    gender: 'Men' as 'Men' | 'Women' | 'Children',
    sizes: [] as string[],
    image_url: '',
    category: '',
    is_best_seller: false,
    colors: [] as string[],
    image_urls: {} as { [color: string]: string },
    is_recovery: false,
    is_eccentric: false
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, categoryFilter, genderFilter, collectionFilter]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await productAPI.getAll();
      setProducts(productsData);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(product => product.category === categoryFilter);
    }

    // Gender filter
    if (genderFilter !== 'all') {
      filtered = filtered.filter(product => product.gender === genderFilter);
    }

    // Collection filter
    if (collectionFilter !== 'all') {
      switch (collectionFilter) {
        case 'best-seller':
          filtered = filtered.filter(product => product.is_best_seller);
          break;
        case 'recovery':
          filtered = filtered.filter(product => product.is_recovery);
          break;
        case 'eccentric':
          filtered = filtered.filter(product => product.is_eccentric);
          break;
      }
    }

    setFilteredProducts(filtered);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const productData = {
        ...newProduct,
        price: parseFloat(newProduct.price),
        colors: newProduct.colors.length > 0 ? newProduct.colors : ['Default'],
        image_urls: Object.keys(newProduct.image_urls).length > 0 
          ? newProduct.image_urls 
          : { [newProduct.colors[0] || 'Default']: newProduct.image_url }
      };
      
      if (editingProduct) {
        await productAPI.update(editingProduct.id, productData);
      } else {
        await productAPI.create(productData);
      }
      
      await loadProducts();
      setShowAddProduct(false);
      setEditingProduct(null);
      resetForm();
    } catch (err) {
      console.error('Error saving product:', err);
      setError('Failed to save product');
    }
  };

  const resetForm = () => {
    setNewProduct({
      name: '',
      description: '',
      price: '',
      gender: 'Men',
      sizes: [],
      image_url: '',
      category: '',
      is_best_seller: false,
      colors: [],
      image_urls: {},
      is_recovery: false,
      is_eccentric: false
    });
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      gender: product.gender,
      sizes: product.sizes,
      image_url: product.image_url || '',
      category: product.category,
      is_best_seller: product.is_best_seller,
      colors: product.colors || ['Default'],
      image_urls: product.image_urls || {},
      is_recovery: product.is_recovery || false,
      is_eccentric: product.is_eccentric || false
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setShowAddProduct(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productAPI.delete(id);
        await loadProducts();
      } catch (err) {
        console.error('Error deleting product:', err);
        setError('Failed to delete product');
      }
    }
  };

  const handleSizeToggle = (size: string) => {
    setNewProduct(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size]
    }));
  };

  const handleColorChange = (index: number, value: string) => {
    setNewProduct(prev => {
      const newColors = [...prev.colors];
      const oldColor = newColors[index];
      newColors[index] = value;
      
      const newImageUrls = { ...prev.image_urls };
      if (oldColor && newImageUrls[oldColor]) {
        newImageUrls[value] = newImageUrls[oldColor];
        delete newImageUrls[oldColor];
      }
      
      return {
        ...prev,
        colors: newColors,
        image_urls: newImageUrls
      };
    });
  };

  const addColor = () => {
    setNewProduct(prev => ({
      ...prev,
      colors: [...prev.colors, '']
    }));
  };

  const removeColor = (index: number) => {
    setNewProduct(prev => {
      const newColors = prev.colors.filter((_, i) => i !== index);
      const colorToRemove = prev.colors[index];
      const newImageUrls = { ...prev.image_urls };
      if (colorToRemove) {
        delete newImageUrls[colorToRemove];
      }
      return {
        ...prev,
        colors: newColors,
        image_urls: newImageUrls
      };
    });
  };

  const handleImageUrlChange = (color: string, url: string) => {
    setNewProduct(prev => ({
      ...prev,
      image_urls: {
        ...prev.image_urls,
        [color]: url
      }
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  const categories = [...new Set(products.map(p => p.category))];
  const bestSellers = filteredProducts.filter(p => p.is_best_seller).length;
  const recoveryProducts = filteredProducts.filter(p => p.is_recovery).length;
  const eccentricProducts = filteredProducts.filter(p => p.is_eccentric).length;
  const averagePrice = filteredProducts.length > 0 
    ? filteredProducts.reduce((sum, p) => sum + p.price, 0) / filteredProducts.length 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="flex items-center text-gray-600 hover:text-gray-800 font-medium mr-6"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Dashboard
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">
                Manage Products
              </h1>
            </div>
            <button
              onClick={() => authAPI.signOut().then(() => navigate('/admin'))}
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{filteredProducts.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Star className="h-8 w-8 text-orange-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Best Sellers</p>
                <p className="text-2xl font-bold text-gray-900">{bestSellers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-green-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Price</p>
                <p className="text-2xl font-bold text-gray-900">${averagePrice.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Filter className="h-8 w-8 text-purple-500" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500 w-full sm:w-64"
                />
              </div>

              {/* Category Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="all">All Categories</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>

              {/* Gender Filter */}
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="all">All Genders</option>
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Children">Children</option>
              </select>

              {/* Collection Filter */}
              <select
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
              >
                <option value="all">All Collections</option>
                <option value="best-seller">Best Sellers</option>
                <option value="recovery">Recovery</option>
                <option value="eccentric">Eccentric</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'list' ? 'bg-white shadow text-teal-600' : 'text-gray-600 hover:text-teal-600'
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${
                    viewMode === 'grid' ? 'bg-white shadow text-teal-600' : 'text-gray-600 hover:text-teal-600'
                  }`}
                >
                  <Grid className="h-4 w-4" />
                </button>
              </div>

              <button
                onClick={loadProducts}
                className="flex items-center bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
              <button
                onClick={() => navigate('/admin/photo-upload')}
                className="flex items-center bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Photos
              </button>
              <button
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setShowAddProduct(true);
                }}
                className="flex items-center bg-gradient-to-r from-teal-500 to-purple-500 text-white px-4 py-2 rounded-md hover:from-teal-600 hover:to-purple-600 transition-all duration-200"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </button>
            </div>
          </div>
        </div>

        {/* Products Display */}
        {viewMode === 'list' ? (
          /* List View */
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Collections
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Colors
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            className="h-12 w-12 rounded-md object-cover"
                            src={product.image_url}
                            alt={product.name}
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {product.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {product.gender} • {product.sizes.length} sizes
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${product.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {product.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-wrap gap-1">
                          {product.is_best_seller && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                              Best Seller
                            </span>
                          )}
                          {product.is_recovery && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-teal-100 text-teal-800">
                              Recovery
                            </span>
                          )}
                          {product.is_eccentric && (
                            <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                              Eccentric
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex space-x-1">
                          {(product.colors || ['Default']).slice(0, 3).map((color, index) => (
                            <div
                              key={index}
                              className="w-4 h-4 rounded-full border border-gray-300"
                              style={{
                                backgroundColor: (() => {
                                  const colorMap: { [key: string]: string } = {
                                    'Black': '#000000', 'White': '#FFFFFF', 'Red': '#DC2626',
                                    'Blue': '#2563EB', 'Green': '#16A34A', 'Yellow': '#EAB308',
                                    'Purple': '#9333EA', 'Pink': '#EC4899', 'Orange': '#EA580C',
                                    'Gray': '#6B7280', 'Navy': '#1E3A8A', 'Maroon': '#7F1D1D',
                                    'Default': '#6B7280'
                                  };
                                  return colorMap[color] || '#6B7280';
                                })()
                              }}
                              title={color}
                            />
                          ))}
                          {(product.colors || []).length > 3 && (
                            <span className="text-xs text-gray-500">+{(product.colors || []).length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditProduct(product)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit Product"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-200">
                <div className="aspect-square overflow-hidden">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">{product.name}</h3>
                    <span className="text-lg font-bold text-purple-600">${product.price.toFixed(2)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{product.gender} • {product.category}</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {product.is_best_seller && (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                        Best Seller
                      </span>
                    )}
                    {product.is_recovery && (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-teal-100 text-teal-800">
                        Recovery
                      </span>
                    )}
                    {product.is_eccentric && (
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                        Eccentric
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex space-x-1">
                      {(product.colors || ['Default']).slice(0, 4).map((color, index) => (
                        <div
                          key={index}
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{
                            backgroundColor: (() => {
                              const colorMap: { [key: string]: string } = {
                                'Black': '#000000', 'White': '#FFFFFF', 'Red': '#DC2626',
                                'Blue': '#2563EB', 'Green': '#16A34A', 'Yellow': '#EAB308',
                                'Purple': '#9333EA', 'Pink': '#EC4899', 'Orange': '#EA580C',
                                'Gray': '#6B7280', 'Navy': '#1E3A8A', 'Maroon': '#7F1D1D',
                                'Default': '#6B7280'
                              };
                              return colorMap[color] || '#6B7280';
                            })()
                          }}
                          title={color}
                        />
                      ))}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditProduct(product)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || categoryFilter !== 'all' || genderFilter !== 'all' || collectionFilter !== 'all'
                ? 'Try adjusting your filters to see more results.'
                : 'Get started by adding your first product.'}
            </p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setShowAddProduct(true);
              }}
              className="bg-gradient-to-r from-teal-500 to-purple-500 text-white px-6 py-3 rounded-md hover:from-teal-600 hover:to-purple-600 transition-all duration-200"
            >
              Add Your First Product
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-2xl w-full my-8 shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <button
                  onClick={() => {
                    setShowAddProduct(false);
                    setEditingProduct(null);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newProduct.description}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gender
                    </label>
                    <select
                      value={newProduct.gender}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, gender: e.target.value as 'Men' | 'Women' | 'Children' }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="Children">Children</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                    required
                  >
                    <option value="">Select a category</option>
                    <option value="t-shirts">T-Shirts</option>
                    <option value="hoodies">Hoodies</option>
                    <option value="sweatshirts">Sweatshirts</option>
                    <option value="tank-tops">Tank Tops</option>
                    <option value="dresses">Dresses</option>
                    <option value="polos">Polo Shirts</option>
                    <option value="cardigans">Cardigans</option>
                    <option value="jackets">Jackets</option>
                    <option value="pants">Pants</option>
                    <option value="shorts">Shorts</option>
                    <option value="skirts">Skirts</option>
                    <option value="accessories">Accessories</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sizes
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL', '2T', '4T', '6', '8', '10', '12'].map(size => (
                      <label key={size} className="flex items-center justify-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer transition-all duration-200 hover:border-teal-300 hover:bg-teal-50 touch-target">
                        <input
                          type="checkbox"
                          checked={newProduct.sizes.includes(size)}
                          onChange={() => handleSizeToggle(size)}
                          className="sr-only"
                        />
                        <span className={`text-sm font-medium transition-colors ${
                          newProduct.sizes.includes(size) 
                            ? 'text-teal-700' 
                            : 'text-gray-700'
                        }`}>
                          {size}
                        </span>
                        {newProduct.sizes.includes(size) && (
                          <div className="absolute inset-0 bg-teal-100 border-2 border-teal-500 rounded-lg pointer-events-none"></div>
                        )}
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Tap to select/deselect sizes. Selected: {newProduct.sizes.length} size{newProduct.sizes.length !== 1 ? 's' : ''}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Colors
                  </label>
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-3">Select from predefined colors or add custom colors</p>
                    
                    {/* Predefined Color Palette */}
                    <div className="grid grid-cols-8 gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
                      {[
                        { name: 'Black', hex: '#000000' },
                        { name: 'White', hex: '#FFFFFF' },
                        { name: 'Red', hex: '#DC2626' },
                        { name: 'Blue', hex: '#2563EB' },
                        { name: 'Green', hex: '#16A34A' },
                        { name: 'Yellow', hex: '#EAB308' },
                        { name: 'Purple', hex: '#9333EA' },
                        { name: 'Pink', hex: '#EC4899' },
                        { name: 'Orange', hex: '#EA580C' },
                        { name: 'Gray', hex: '#6B7280' },
                        { name: 'Navy', hex: '#1E3A8A' },
                        { name: 'Maroon', hex: '#7F1D1D' },
                        { name: 'Teal', hex: '#0D9488' },
                        { name: 'Indigo', hex: '#4F46E5' },
                        { name: 'Lime', hex: '#65A30D' },
                        { name: 'Rose', hex: '#E11D48' }
                      ].map((color) => (
                        <button
                          key={color.name}
                          type="button"
                          onClick={() => {
                            if (!newProduct.colors.includes(color.name)) {
                              setNewProduct(prev => ({
                                ...prev,
                                colors: [...prev.colors, color.name]
                              }));
                            }
                          }}
                          className={`w-8 h-8 rounded-full border-2 transition-all duration-200 hover:scale-110 ${
                            newProduct.colors.includes(color.name)
                              ? 'ring-2 ring-teal-500 ring-offset-2 scale-110'
                              : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-1'
                          } ${color.name === 'White' ? 'border-gray-300' : 'border-gray-200'}`}
                          style={{ 
                            backgroundColor: color.hex,
                            boxShadow: color.name === 'White' ? 'inset 0 0 0 1px rgba(0,0,0,0.1)' : 'none'
                          }}
                          title={`Add ${color.name}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Selected Colors List */}
                  {newProduct.colors.map((color, index) => (
                    <div key={index} className="flex gap-2 mb-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      {/* Color Preview */}
                      <div className="flex items-center">
                        <div 
                          className="w-8 h-8 rounded-full border-2 border-gray-300 flex-shrink-0"
                          style={{ 
                            backgroundColor: (() => {
                              const colorMap: { [key: string]: string } = {
                                'Black': '#000000', 'White': '#FFFFFF', 'Red': '#DC2626',
                                'Blue': '#2563EB', 'Green': '#16A34A', 'Yellow': '#EAB308',
                                'Purple': '#9333EA', 'Pink': '#EC4899', 'Orange': '#EA580C',
                                'Gray': '#6B7280', 'Navy': '#1E3A8A', 'Maroon': '#7F1D1D',
                                'Teal': '#0D9488', 'Indigo': '#4F46E5', 'Lime': '#65A30D',
                                'Rose': '#E11D48'
                              };
                              return colorMap[color] || '#6B7280';
                            })(),
                            boxShadow: color === 'White' ? 'inset 0 0 0 1px rgba(0,0,0,0.1)' : 'none'
                          }}
                        />
                      </div>
                      
                      {/* Color Name Input */}
                      <input
                        type="text"
                        value={color}
                        onChange={(e) => handleColorChange(index, e.target.value)}
                        className="w-32 border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
                        placeholder="Color name"
                      />
                      
                      {/* Image URL Input */}
                      <input
                        type="url"
                        value={newProduct.image_urls[color] || ''}
                        onChange={(e) => handleImageUrlChange(color, e.target.value)}
                        className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                        placeholder="Image URL for this color"
                      />
                      
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeColor(index)}
                        className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded-md transition-colors"
                        title="Remove color"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  
                  {/* Add Custom Color Button */}
                  <button
                    type="button"
                    onClick={addColor}
                    className="flex items-center text-teal-600 hover:text-teal-800 text-sm font-medium hover:bg-teal-50 px-3 py-2 rounded-md transition-colors"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Custom Color
                  </button>
                  
                  {newProduct.colors.length === 0 && (
                    <p className="text-xs text-gray-500 mt-2 italic">
                      Select colors from the palette above or add custom colors
                    </p>
                  )}
                </div>

                {/* Collections Section */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Collections
                  </label>
                  <p className="text-xs text-gray-500 mb-4">
                    Select which collections this product belongs to
                  </p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Best Seller */}
                    <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-orange-300 transition-colors">
                      <input
                        type="checkbox"
                        id="is_best_seller"
                        checked={newProduct.is_best_seller}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, is_best_seller: e.target.checked }))}
                        className="mt-1 rounded border-gray-300 text-orange-600 focus:ring-orange-500 focus:ring-2"
                      />
                      <div className="flex-1">
                        <label htmlFor="is_best_seller" className="block text-sm font-medium text-gray-900 cursor-pointer">
                          ⭐ Best Seller
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                          Mark as a top-selling product
                        </p>
                      </div>
                    </div>

                    {/* Recovery Collection */}
                    <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-teal-300 transition-colors">
                      <input
                        type="checkbox"
                        id="is_recovery"
                        checked={newProduct.is_recovery}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, is_recovery: e.target.checked }))}
                        className="mt-1 rounded border-gray-300 text-teal-600 focus:ring-teal-500 focus:ring-2"
                      />
                      <div className="flex-1">
                        <label htmlFor="is_recovery" className="block text-sm font-medium text-gray-900 cursor-pointer">
                          ❤️ Recovery Collection
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                          Products supporting recovery journeys
                        </p>
                      </div>
                    </div>

                    {/* Eccentric Collection */}
                    <div className="flex items-start space-x-3 p-3 bg-white rounded-lg border border-gray-200 hover:border-purple-300 transition-colors">
                      <input
                        type="checkbox"
                        id="is_eccentric"
                        checked={newProduct.is_eccentric}
                        onChange={(e) => setNewProduct(prev => ({ ...prev, is_eccentric: e.target.checked }))}
                        className="mt-1 rounded border-gray-300 text-purple-600 focus:ring-purple-500 focus:ring-2"
                      />
                      <div className="flex-1">
                        <label htmlFor="is_eccentric" className="block text-sm font-medium text-gray-900 cursor-pointer">
                          ✨ Eccentric Collection
                        </label>
                        <p className="text-xs text-gray-500 mt-1">
                          Unique, bold, and creative designs
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Default Image URL
                  </label>
                  <input
                    type="url"
                    value={newProduct.image_url}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, image_url: e.target.value }))}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-teal-500 focus:border-teal-500"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddProduct(false);
                      setEditingProduct(null);
                      resetForm();
                    }}
                    className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-teal-500 to-purple-500 text-white rounded-md hover:from-teal-600 hover:to-purple-600 transition-all duration-200"
                  >
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProductsPage;