/*
  # Add Product Category Columns

  1. New Columns
    - `is_recovery` (boolean, indicates if product belongs to recovery collection)
    - `is_eccentric` (boolean, indicates if product belongs to eccentric collection)
    
  2. Data Migration
    - Set default values for existing products
    - Update products based on name/description patterns
    
  3. Security
    - Maintain existing RLS policies
*/

-- Add is_recovery column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_recovery'
  ) THEN
    ALTER TABLE products ADD COLUMN is_recovery boolean DEFAULT false;
    RAISE NOTICE 'Added is_recovery column to products table';
  ELSE
    RAISE NOTICE 'is_recovery column already exists in products table';
  END IF;
END $$;

-- Add is_eccentric column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_eccentric'
  ) THEN
    ALTER TABLE products ADD COLUMN is_eccentric boolean DEFAULT false;
    RAISE NOTICE 'Added is_eccentric column to products table';
  ELSE
    RAISE NOTICE 'is_eccentric column already exists in products table';
  END IF;
END $$;

-- Update existing products based on their names and descriptions
UPDATE products
SET is_recovery = true
WHERE 
  name ILIKE '%recovery%' OR 
  name ILIKE '%warrior%' OR 
  name ILIKE '%strength%' OR 
  name ILIKE '%journey%' OR
  description ILIKE '%recovery%' OR
  description ILIKE '%strength%' OR
  description ILIKE '%journey%';

UPDATE products
SET is_eccentric = true
WHERE 
  name ILIKE '%eccentric%' OR 
  name ILIKE '%unique%' OR 
  name ILIKE '%style%' OR
  description ILIKE '%eccentric%' OR
  description ILIKE '%unique%' OR
  description ILIKE '%style%';

-- Add comments to explain the new columns
COMMENT ON COLUMN products.is_recovery IS 'Indicates if the product belongs to the recovery collection';
COMMENT ON COLUMN products.is_eccentric IS 'Indicates if the product belongs to the eccentric collection';