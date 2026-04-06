/*
  # Add product category columns

  1. New Columns
    - `is_recovery` (boolean, default false) - Marks products as part of the Recovery collection
    - `is_eccentric` (boolean, default false) - Marks products as part of the Eccentric collection

  2. Changes
    - Add two new boolean columns to the products table
    - Set default values to false for existing products
    - These columns will be used for product categorization and filtering

  3. Security
    - No RLS changes needed as existing policies cover all columns
*/

-- Add is_recovery column to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_recovery'
  ) THEN
    ALTER TABLE products ADD COLUMN is_recovery boolean DEFAULT false;
  END IF;
END $$;

-- Add is_eccentric column to products table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'is_eccentric'
  ) THEN
    ALTER TABLE products ADD COLUMN is_eccentric boolean DEFAULT false;
  END IF;
END $$;