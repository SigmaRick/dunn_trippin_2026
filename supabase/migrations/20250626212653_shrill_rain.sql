/*
  # Add Color Variants Support for T-shirts

  1. Schema Changes
    - Add `colors` column (text array) to store available colors
    - Add `image_urls` column (jsonb) to map colors to their respective image URLs
    - Update existing products to include default color data
    
  2. Data Migration
    - Migrate existing T-shirt products to include 'Black' as default color
    - Move current image_url to image_urls mapping
    
  3. Security
    - Maintain existing RLS policies for public read and admin write access
*/

-- Add new columns for color variants
DO $$
BEGIN
  -- Add colors column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'colors'
  ) THEN
    ALTER TABLE products ADD COLUMN colors text[] DEFAULT '{}';
  END IF;

  -- Add image_urls column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'image_urls'
  ) THEN
    ALTER TABLE products ADD COLUMN image_urls jsonb DEFAULT '{}';
  END IF;
END $$;

-- Migrate existing T-shirt products to include default color data
UPDATE products 
SET 
  colors = ARRAY['Black'],
  image_urls = jsonb_build_object('Black', image_url)
WHERE 
  category ILIKE '%t-shirt%' OR category ILIKE '%tee%'
  AND (colors IS NULL OR array_length(colors, 1) IS NULL)
  AND image_url IS NOT NULL;

-- For non-T-shirt products, set a default color if none exists
UPDATE products 
SET 
  colors = ARRAY['Default'],
  image_urls = jsonb_build_object('Default', image_url)
WHERE 
  (colors IS NULL OR array_length(colors, 1) IS NULL)
  AND image_url IS NOT NULL;

-- Add check constraint to ensure colors array is not empty
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'products_colors_not_empty'
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_colors_not_empty 
    CHECK (array_length(colors, 1) > 0);
  END IF;
END $$;

-- Add check constraint to ensure image_urls is not empty
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints
    WHERE constraint_name = 'products_image_urls_not_empty'
  ) THEN
    ALTER TABLE products ADD CONSTRAINT products_image_urls_not_empty 
    CHECK (jsonb_typeof(image_urls) = 'object' AND image_urls != '{}');
  END IF;
END $$;