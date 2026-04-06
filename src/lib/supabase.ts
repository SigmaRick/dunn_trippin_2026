import { createClient } from '@supabase/supabase-js';

// Get Supabase configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate that required environment variables are present
if (!supabaseUrl) {
  console.error('CRITICAL ERROR: Missing VITE_SUPABASE_URL environment variable. Application will not function correctly.');
  console.log('Current environment variables:', {
    NODE_ENV: import.meta.env.MODE,
    VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
    hasAnonKey: !!import.meta.env.VITE_SUPABASE_ANON_KEY
  });
}

if (!supabaseAnonKey) {
  console.error('CRITICAL ERROR: Missing VITE_SUPABASE_ANON_KEY environment variable. Application will not function correctly.');
}

console.log('Supabase configuration:', {
  url: supabaseUrl,
  hasAnonKey: !!supabaseAnonKey,
  environment: import.meta.env.MODE
});

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: { 
      'X-Client-Info': 'dunn-trippin-apparel-production'
    }
  },
  db: {
    schema: 'public'
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
}); 

// Retry utility function
const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Supabase production operation attempt ${attempt}/${maxRetries}`);
      return await operation();
    } catch (error) {
      lastError = error as Error;
      console.warn(`Supabase attempt ${attempt} failed:`, {
        message: error.message,
        code: error.code,
        details: error.details
      });
      
      if (attempt === maxRetries) {
        break;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * attempt));
    }
  }
  
  console.error('All Supabase retry attempts failed:', lastError);
  throw lastError!;
};

// Enhanced error handling function
const handleSupabaseError = (error: any, operation: string) => {
  console.error(`Supabase production ${operation} error:`, error);
  console.error('Production error details:', {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
    status: error.status
  });
  
  if (error.message?.includes('Failed to fetch')) {
    throw new Error(`Network connection error during production ${operation}. Please check your internet connection and try again.`);
  }
  
  if (error.message?.includes('timeout')) {
    throw new Error(`Request timeout during production ${operation}. Please try again.`);
  }
  
  if (error.code === 'PGRST301') {
    throw new Error(`Production database connection error during ${operation}. Please try again.`);
  }
  
  if (error.code === 'PGRST116') {
    return null; // Not found - this is handled by callers
  }
  
  throw error;
};

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  gender: 'Men' | 'Women' | 'Children';
  sizes: string[];
  image_url: string;
  colors: string[];
  is_recovery?: boolean;
  is_eccentric?: boolean;
  image_urls: { [color: string]: string };
  category: string;
  is_best_seller: boolean;
  created_at: string;
}

// Product API functions
export const productAPI = {
  // Get all products
  async getAll(): Promise<Product[]> {
    console.log('productAPI.getAll() called in production');
    console.log('Supabase production client config:', {
      url: supabaseUrl,
      hasKey: 'PRODUCTION KEY PRESENT',
      environment: 'production'
    });
    
    return retryOperation(async () => {
      console.log('Executing Supabase production query for all products...');
      
      // Test connection first
      try {
        const { data: testData, error: testError } = await supabase
          .from('products')
          .select('count')
          .limit(1);
        
        console.log('Production connection test result:', { 
          success: !testError,
          count: testData ? 'data received' : 'no data'
        });
      } catch (testErr) {
        console.error('Production connection test failed:', testErr);
      }
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      
      console.log('Supabase production response:', { 
        dataLength: data?.length || 0, 
        hasError: !!error,
        hasData: !!data
      });
      
      if (error) {
        console.error('Supabase production error in getAll():', error);
        handleSupabaseError(error, 'product fetch');
      }
      
      if (!data || data.length === 0) {
        console.warn('No products returned from production database');
        return [];
      }
      
      console.log('Successfully returning production products:', data.length);
      return data || [];
    });
  },

  // Get product by ID
  async getById(id: string): Promise<Product | null> {
    console.log('productAPI.getById() called with ID:', id);
    
    return retryOperation(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      
      console.log('Supabase getById response:', { data, error });
      
      if (error) {
        console.error('Supabase error in getById():', error);
        const result = handleSupabaseError(error, 'product fetch by ID');
        if (result === null) return null; // Not found
      }
      
      console.log('Returning product data:', data);
      return data;
    });
  },

  // Get products by gender
  async getByGender(gender: string): Promise<Product[]> {
    return retryOperation(async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('gender', gender)
        .order('created_at', { ascending: false });
      
      if (error) {
        handleSupabaseError(error, 'product fetch by gender');
      }
      
      return data || [];
    });
  },

  // Get best sellers
  async getBestSellers(limit?: number): Promise<Product[]> {
    return retryOperation(async () => {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_best_seller', true)
        .order('created_at', { ascending: false });
      
      if (limit) {
        query = query.limit(limit);
      }
      
      const { data, error } = await query;
      if (error) {
        handleSupabaseError(error, 'best sellers fetch');
      }
      
      return data || [];
    });
  },

  // Get latest products
  async getLatest(limit?: number): Promise<Product[]> {
    return retryOperation(async () => {
      let query = supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (limit) {
        query = query.limit(limit);
      }
      
      const { data, error } = await query;
      if (error) {
        handleSupabaseError(error, 'latest products fetch');
      }
      
      return data || [];
    });
  },

  // Create new product
  async create(product: Omit<Product, 'id' | 'created_at'>): Promise<Product> {
    return retryOperation(async () => {
      const { data, error } = await supabase
        .from('products')
        .insert([product])
        .select()
        .single();
      
      if (error) {
        handleSupabaseError(error, 'product creation');
      }
      
      return data;
    });
  },

  // Update product
  async update(id: string, updates: Partial<Omit<Product, 'id' | 'created_at'>>): Promise<Product> {
    return retryOperation(async () => {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        handleSupabaseError(error, 'product update');
      }
      
      return data;
    });
  },

  // Delete product
  async delete(id: string): Promise<void> {
    return retryOperation(async () => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      
      if (error) {
        handleSupabaseError(error, 'product deletion');
      }
    });
  },

  // Filter products
  async filter(filters: {
    gender?: string[];
    sizes?: string[];
    sortBy?: 'newest' | 'price-low' | 'price-high' | 'best-seller' | 'recovery' | 'eccentric' | 'all' | string;
  }): Promise<Product[]> {
    return retryOperation(async () => {
      console.log('productAPI.filter() called with sortBy:', filters.sortBy);
      let query = supabase.from('products').select('*');

      // Apply gender filter
      if (filters.gender && filters.gender.length > 0) {
        query = query.in('gender', filters.gender);
      }

      // Apply size filter (check if any of the product sizes match the filter)
      if (filters.sizes && filters.sizes.length > 0) {
        query = query.overlaps('sizes', filters.sizes);
      }

      // Apply sorting
      console.log('Applying sortBy filter:', filters.sortBy);
      switch (filters.sortBy) {
        case 'price-low':
          query = query.order('price', { ascending: true });
          break;
        case 'price-high':
          query = query.order('price', { ascending: false });
          break;
        case 'best-sellers':
        case 'best-seller':
          query = query.order('is_best_seller', { ascending: false }).order('created_at', { ascending: false });
          break;
        case 'recovery':
          // Filter for recovery-themed products using the is_recovery field
          query = query.eq('is_recovery', true)
                      .order('is_best_seller', { ascending: false })
                      .order('created_at', { ascending: false });
          break;
        case 'eccentric':
          // Filter for eccentric-themed products using the is_eccentric field
          query = query.eq('is_eccentric', true)
                      .order('is_best_seller', { ascending: false })
                      .order('created_at', { ascending: false });
          break;
        default: // newest
          query = query.order('created_at', { ascending: false });
          break;
      }
      
      console.log('Executing Supabase query with sortBy:', filters.sortBy);
      
      // Add additional logging to debug the query
      if (filters.sortBy === 'recovery') {
        console.log('Recovery filter applied, checking query structure');
      } else if (filters.sortBy === 'eccentric') {
        console.log('Eccentric filter applied, checking query structure');
      }
      
      const { data, error } = await query;
      if (error) {
        console.error('Supabase error in filter():', error);
        handleSupabaseError(error, 'product filtering');
      }
      
      if (data) {
        console.log(`Supabase returned ${data.length} products for filter: ${filters.sortBy}`, {
          bestSellers: data.filter(p => p.is_best_seller).length,
          recovery: data.filter(p => p.is_recovery).length,
          eccentric: data.filter(p => p.is_eccentric).length,
          firstFew: data.slice(0, 3).map(p => ({ 
            id: p.id, name: p.name, is_best_seller: p.is_best_seller, is_recovery: p.is_recovery, is_eccentric: p.is_eccentric 
          }))
        });
      }
      
      return data || [];
    });
  }
};

// Utility function to check if a column exists in a table
const hasColumn = async (table: string, column: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase.rpc('has_column', { 
      table_name: table,
      column_name: column
    });
    
    if (error) {
      console.warn(`Error checking for column ${column} in ${table}:`, error);
      return false;
    }
    
    return !!data;
  } catch (error) {
    console.warn(`Error checking for column ${column} in ${table}:`, error);
    return false;
  }
};

// Auth functions
export const authAPI = {
  // Sign in with email and password
  async signIn(email: string, password: string) {
    console.log('Attempting to sign in with:', { email, url: supabaseUrl });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error('Auth error:', error);
      
      // Handle specific error cases with helpful messages
      if (error.message.includes('Email not confirmed') || error.code === 'email_not_confirmed') {
        throw new Error('Email not confirmed. SETUP REQUIRED: Go to Supabase Dashboard → Authentication → Settings → Email Auth → Set "Enable email confirmations" to OFF. Or manually confirm the admin user email in Authentication → Users.');
      } else if (error.message.includes('Invalid login credentials') || error.code === 'invalid_credentials') {
        throw new Error('Invalid login credentials. Please ensure the admin user exists in the Supabase Auth dashboard.');
      } else if (error.message.includes('User not found') || error.code === 'user_not_found') {
        throw new Error('Admin user not found. Please create the admin user in the Supabase Auth dashboard.');
      }
      
      throw new Error(error.message || 'Authentication failed');
    }
    
    console.log('Sign in successful:', data);
    return data;
  },

  // Sign out
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Get current user
  async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) throw error;
    return user;
  },

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const user = await this.getCurrentUser();
      return !!user;
    } catch (error) {
      console.error('Error checking authentication:', error);
      return false;
    }
  }
};

// Storage functions
export const storageAPI = {
  // Upload image to storage
  async uploadImage(file: File, path?: string): Promise<string> {
    console.log('📤 Starting upload for:', file.name, 'Size:', file.size, 'bytes', 'Type:', file.type);
    
    if (!file) {
      throw new Error('No file provided for upload');
    }
    
    if (file.size === 0) {
      throw new Error('File is empty');
    }
    
    if (file.size > 50 * 1024 * 1024) { // 50MB limit
      throw new Error('File size too large. Maximum size is 50MB.');
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      throw new Error('File must be an image');
    }
    
    const fileExt = file.name.split('.').pop();
    const fileName = path || `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = fileName.includes('/') ? fileName : `uploads/${fileName}`;
    
    console.log('📁 Uploading to path:', filePath);
    
    // Check if file already exists
    const { data: existingFile } = await supabase.storage
      .from('images')
      .list(filePath.split('/').slice(0, -1).join('/'), {
        search: fileName.split('/').pop()
      });
    
    if (existingFile && existingFile.length > 0) {
      console.log('⚠️ File already exists, using unique name');
      const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const uniquePath = filePath.includes('/') 
        ? filePath.replace(fileName.split('/').pop()!, uniqueFileName)
        : `uploads/${uniqueFileName}`;
      console.log('📁 Using unique path:', uniquePath);
      return this.uploadImage(file, uniquePath);
    }

    console.log('🚀 Starting Supabase upload...');
    const { data: uploadData, error } = await supabase.storage
      .from('images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false, // Don't overwrite existing files
        duplex: 'half' // Required for some browsers
      });

    if (error) {
      console.error('❌ Upload error:', error);
      
      // Handle specific error cases
      if (error.message?.includes('already exists')) {
        console.log('🔄 File exists, retrying with unique name...');
        const uniqueFileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const uniquePath = filePath.includes('/') 
          ? filePath.replace(fileName.split('/').pop()!, uniqueFileName)
          : `uploads/${uniqueFileName}`;
        return this.uploadImage(file, uniquePath);
      }
      
      throw new Error(`Upload failed: ${error.message || 'Unknown error'}`);
    }
    
    if (!uploadData) {
      throw new Error('Upload completed but no data returned');
    }
    
    console.log('✅ Upload successful:', uploadData);
    console.log('📍 File uploaded to:', uploadData.path);

    // Wait a moment for the file to be fully processed
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log('🔗 Getting public URL...');
    const { data: urlData } = supabase.storage
      .from('images')
      .getPublicUrl(filePath);

    if (!urlData.publicUrl) {
      throw new Error('Failed to generate public URL');
    }
    
    console.log('✅ Public URL generated:', urlData.publicUrl);
    
    // Verify the file exists by trying to fetch it
    try {
      const response = await fetch(urlData.publicUrl, { method: 'HEAD' });
      if (!response.ok) {
        console.warn('⚠️ File may not be immediately accessible:', response.status);
      } else {
        console.log('✅ File verified accessible at public URL');
      }
    } catch (verifyError) {
      console.warn('⚠️ Could not verify file accessibility:', verifyError);
      // Don't throw error here, the upload was successful
    }
    
    return urlData.publicUrl;
  },

  // Delete image from storage
  async deleteImage(url: string): Promise<void> {
    // Extract file path from URL
    const urlParts = url.split('/');
    const filePath = urlParts.slice(-2).join('/'); // Get last two parts (folder/filename)

    const { error } = await supabase.storage
      .from('images')
      .remove([filePath]);

    if (error) throw error;
  }
};

// Order and payment interfaces
export interface Order {
  id: string;
  user_id?: string;
  product_ids: string[];
  total: number;
  subtotal: number;
  shipping_cost: number;
  tax_amount: number;
  payment_status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
  transaction_id?: string;
  clover_order_id?: string;
  color_selections: { [productId: string]: string };
  shipping_rate_id?: string;
  created_at: string;
  customer_email?: string;
  customer_phone?: string;
  customer_name?: string;
  items: Array<{
    productId: string;
    name: string;
    price: number;
    quantity: number;
    size: string;
    color: string;
  }>;
  shipping_address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  billing_address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  order_status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  updated_at: string;
}

export interface ShippingRate {
  id: string;
  name: string;
  amount: number;
  description?: string;
  is_active: boolean;
  created_at: string;
}

export interface TaxRate {
  id: string;
  name: string;
  rate: number;
  location?: string;
  created_at: string;
}

// Order API functions
export const orderAPI = {
  // Get all orders (admin only)
  async getAll(): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get order by ID
  async getById(id: string): Promise<Order | null> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  },

  // Get user orders
  async getUserOrders(userId: string): Promise<Order[]> {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Update order status
  async updateStatus(id: string, status: Order['order_status']): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .update({ order_status: status })
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Update payment status
  async updatePaymentStatus(id: string, status: Order['payment_status'], transactionId?: string): Promise<Order> {
    const updates: any = { payment_status: status };
    if (transactionId) updates.transaction_id = transactionId;

    const { data, error } = await supabase
      .from('orders')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Create new order
  async create(orderData: Omit<Order, 'id' | 'created_at' | 'updated_at'>): Promise<Order> {
    const { data, error } = await supabase
      .from('orders')
      .insert([orderData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  // Delete order
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  },

  // Bulk delete orders
  async bulkDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('orders')
      .delete()
      .in('id', ids);
    
    if (error) throw error;
  }
};

// Shipping API functions
export const shippingAPI = {
  // Get active shipping rates
  async getActiveRates(): Promise<ShippingRate[]> {
    const { data, error } = await supabase
      .from('shipping_rates')
      .select('*')
      .eq('is_active', true)
      .order('amount', { ascending: true });
    
    if (error) throw error;
    return data || [];
  },

  // Get all shipping rates (admin)
  async getAll(): Promise<ShippingRate[]> {
    const { data, error } = await supabase
      .from('shipping_rates')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }
};

// Tax API functions
export const taxAPI = {
  // Get all tax rates
  async getAll(): Promise<TaxRate[]> {
    const { data, error } = await supabase
      .from('tax_rates')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  },

  // Get tax rate by location
  async getByLocation(location: string): Promise<TaxRate | null> {
    const { data, error } = await supabase
      .from('tax_rates')
      .select('*')
      .eq('location', location)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    return data;
  }
};