/*
  # Remove Sample Products Added by Migration

  This migration removes the sample products that were incorrectly added
  and ensures the existing products work properly with the current schema.

  1. Remove sample products added by previous migration
  2. Fix existing products to work with current schema
  3. Maintain existing product data
*/

-- Remove the sample products that were added (they have specific names)
DELETE FROM products WHERE name IN (
  'Recovery Strong Tee',
  'Eccentric Vibes Hoodie', 
  'Journey Tank Top',
  'Bold Recovery Sweatshirt',
  'Unique Style Dress',
  'Recovery Warrior Polo'
) AND created_at > '2025-01-01'::timestamptz;

-- Fix existing products to ensure they have required fields
-- Only update products that have missing or invalid data

-- Fix colors array for products that don't have it
UPDATE products 
SET colors = ARRAY['Default']
WHERE colors IS NULL OR array_length(colors, 1) IS NULL;

-- Fix image_urls for products that don't have it
UPDATE products 
SET image_urls = jsonb_build_object('Default', image_url)
WHERE (image_urls IS NULL OR image_urls = '{}' OR image_urls = 'null'::jsonb)
AND image_url IS NOT NULL;

-- Ensure boolean fields have proper values
UPDATE products 
SET 
  is_recovery = COALESCE(is_recovery, false),
  is_eccentric = COALESCE(is_eccentric, false),
  is_best_seller = COALESCE(is_best_seller, false)
WHERE 
  is_recovery IS NULL OR is_eccentric IS NULL OR is_best_seller IS NULL;

-- Log the final product count
DO $$
DECLARE
  product_count integer;
BEGIN
  SELECT COUNT(*) INTO product_count FROM products;
  RAISE NOTICE 'Products remaining after cleanup: %', product_count;
END $$;