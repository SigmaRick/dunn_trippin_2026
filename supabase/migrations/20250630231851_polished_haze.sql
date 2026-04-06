/*
  # Add Recovery and Eccentric Category Fields to Products

  1. Schema Changes
    - Add `is_recovery` column (boolean) to identify recovery-themed products
    - Add `is_eccentric` column (boolean) to identify eccentric-themed products
    - Set default values to false for both columns
    
  2. Security
    - Maintain existing RLS policies
    
  3. Utility Function
    - Add a function to check if a column exists in a table
*/

-- Add is_recovery column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_recovery'
  ) THEN
    ALTER TABLE products ADD COLUMN is_recovery boolean DEFAULT false;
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
  END IF;
END $$;

-- Create a function to check if a column exists in a table
CREATE OR REPLACE FUNCTION has_column(table_name text, column_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  column_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = $1
    AND column_name = $2
  ) INTO column_exists;
  
  RETURN column_exists;
END;
$$;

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

-- Add comment to explain the new columns
COMMENT ON COLUMN products.is_recovery IS 'Indicates if the product belongs to the recovery collection';
COMMENT ON COLUMN products.is_eccentric IS 'Indicates if the product belongs to the eccentric collection';