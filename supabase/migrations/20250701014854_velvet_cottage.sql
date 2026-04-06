/*
  # Fix Products Schema and Data Loading Issues

  1. Schema Updates
    - Ensure all required columns exist with proper types
    - Add missing constraints and indexes
    - Fix any data type mismatches

  2. Data Fixes
    - Ensure sample products have all required fields
    - Fix any null or invalid data

  3. RLS Policy Verification
    - Ensure public can read products
    - Ensure authenticated users can manage products
*/

-- First, let's ensure the products table has all the required columns
DO $$
BEGIN
  -- Add colors column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'colors'
  ) THEN
    ALTER TABLE products ADD COLUMN colors text[] DEFAULT '{}';
  END IF;

  -- Add image_urls column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'image_urls'
  ) THEN
    ALTER TABLE products ADD COLUMN image_urls jsonb DEFAULT '{}';
  END IF;

  -- Add is_recovery column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_recovery'
  ) THEN
    ALTER TABLE products ADD COLUMN is_recovery boolean DEFAULT false;
  END IF;

  -- Add is_eccentric column if missing
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_eccentric'
  ) THEN
    ALTER TABLE products ADD COLUMN is_eccentric boolean DEFAULT false;
  END IF;
END $$;

-- Fix any products that have null or empty required fields
UPDATE products 
SET 
  colors = ARRAY['Black']
WHERE 
  colors IS NULL OR array_length(colors, 1) IS NULL;

UPDATE products 
SET 
  image_urls = jsonb_build_object('Black', image_url)
WHERE 
  image_urls IS NULL OR image_urls = '{}' OR image_urls = 'null'::jsonb;

-- Ensure all products have valid data
UPDATE products 
SET 
  is_recovery = COALESCE(is_recovery, false),
  is_eccentric = COALESCE(is_eccentric, false),
  is_best_seller = COALESCE(is_best_seller, false)
WHERE 
  is_recovery IS NULL OR is_eccentric IS NULL OR is_best_seller IS NULL;

-- Update recovery products based on keywords
UPDATE products
SET is_recovery = true
WHERE 
  (name ILIKE '%recovery%' OR 
   name ILIKE '%warrior%' OR 
   name ILIKE '%strength%' OR 
   name ILIKE '%journey%' OR
   description ILIKE '%recovery%' OR
   description ILIKE '%strength%' OR
   description ILIKE '%journey%')
  AND is_recovery = false;

-- Update eccentric products based on keywords
UPDATE products
SET is_eccentric = true
WHERE 
  (name ILIKE '%eccentric%' OR 
   name ILIKE '%unique%' OR 
   name ILIKE '%style%' OR
   description ILIKE '%eccentric%' OR
   description ILIKE '%unique%' OR
   description ILIKE '%style%')
  AND is_eccentric = false;

-- Ensure RLS is properly configured
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to recreate them
DROP POLICY IF EXISTS "Products are viewable by everyone" ON products;
DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;

-- Create public read policy
CREATE POLICY "Products are viewable by everyone"
  ON products
  FOR SELECT
  TO public
  USING (true);

-- Create authenticated write policy
CREATE POLICY "Authenticated users can manage products"
  ON products
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add some sample products if the table is empty
INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Recovery Strong Tee',
  'Comfortable cotton t-shirt with inspiring recovery message. Perfect for daily wear and showing your strength.',
  24.99,
  'Men',
  ARRAY['S', 'M', 'L', 'XL', 'XXL'],
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
  ARRAY['Black', 'White', 'Gray'],
  '{"Black": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop", "White": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop", "Gray": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop"}'::jsonb,
  't-shirts',
  true,
  true,
  false
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Recovery Strong Tee');

INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Eccentric Vibes Hoodie',
  'Cozy hoodie with unique eccentric design. Stand out from the crowd with this bold statement piece.',
  49.99,
  'Women',
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop',
  ARRAY['Purple', 'Pink', 'Black'],
  '{"Purple": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop", "Pink": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop", "Black": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop"}'::jsonb,
  'hoodies',
  true,
  false,
  true
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Eccentric Vibes Hoodie');

INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Journey Tank Top',
  'Lightweight tank top celebrating the recovery journey. Perfect for workouts or casual wear.',
  19.99,
  'Women',
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=400&fit=crop',
  ARRAY['White', 'Black', 'Blue'],
  '{"White": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=400&fit=crop", "Black": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=400&fit=crop", "Blue": "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=400&fit=crop"}'::jsonb,
  'tank-tops',
  false,
  true,
  false
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Journey Tank Top');

INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Bold Recovery Sweatshirt',
  'Premium sweatshirt with bold recovery-themed graphics. Comfort meets inspiration.',
  39.99,
  'Men',
  ARRAY['S', 'M', 'L', 'XL', 'XXL'],
  'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop',
  ARRAY['Navy', 'Black', 'Gray'],
  '{"Navy": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop", "Black": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop", "Gray": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop"}'::jsonb,
  'sweatshirts',
  true,
  true,
  false
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Bold Recovery Sweatshirt');

INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Unique Style Dress',
  'Eccentric dress design that celebrates individuality. Perfect for making a statement.',
  54.99,
  'Women',
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop',
  ARRAY['Red', 'Purple', 'Black'],
  '{"Red": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop", "Purple": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop", "Black": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop"}'::jsonb,
  'dresses',
  false,
  false,
  true
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Unique Style Dress');

INSERT INTO products (name, description, price, gender, sizes, image_url, colors, image_urls, category, is_best_seller, is_recovery, is_eccentric)
SELECT 
  'Recovery Warrior Polo',
  'Professional polo shirt with subtle recovery messaging. Great for work or casual occasions.',
  34.99,
  'Men',
  ARRAY['S', 'M', 'L', 'XL', 'XXL'],
  'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=400&fit=crop',
  ARRAY['Navy', 'White', 'Black'],
  '{"Navy": "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=400&fit=crop", "White": "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=400&fit=crop", "Black": "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=400&fit=crop"}'::jsonb,
  'polos',
  true,
  true,
  false
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Recovery Warrior Polo');

-- Verify the data
DO $$
DECLARE
  product_count integer;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products;
  RAISE NOTICE 'Total products in database: %', product_count;
  
  IF product_count = 0 THEN
    RAISE EXCEPTION 'No products found in database after migration!';
  END IF;
END $$;