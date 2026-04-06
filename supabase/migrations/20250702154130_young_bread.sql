/*
  # Fix image_url column to be nullable

  1. Schema Changes
    - Make image_url column nullable since we now use image_urls (jsonb) for color variants
    - Update existing products to ensure they have proper image_urls data
    - Add fallback logic for products without image_urls

  2. Data Migration
    - Ensure all existing products have proper image_urls data
    - Set image_url to first available image from image_urls if needed

  3. Security
    - Maintain existing RLS policies
*/

-- Make image_url nullable since we now use image_urls for color variants
ALTER TABLE products ALTER COLUMN image_url DROP NOT NULL;

-- Update products that have image_urls but missing image_url
UPDATE products 
SET image_url = (
  SELECT value::text 
  FROM jsonb_each_text(image_urls) 
  LIMIT 1
)
WHERE image_url IS NULL 
AND image_urls IS NOT NULL 
AND image_urls != '{}'::jsonb;

-- For products that still don't have image_url, set a placeholder
UPDATE products 
SET image_url = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop'
WHERE image_url IS NULL;

-- Ensure all products have proper image_urls structure
UPDATE products 
SET image_urls = jsonb_build_object(
  COALESCE(colors[1], 'Default'), 
  COALESCE(image_url, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop')
)
WHERE image_urls IS NULL OR image_urls = '{}'::jsonb;

-- Add comment explaining the change
COMMENT ON COLUMN products.image_url IS 'Legacy image URL field - nullable since we now use image_urls for color variants';