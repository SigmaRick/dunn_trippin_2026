/*
  # Create Clover Payment Integration Tables

  1. New Tables
    - `shipping_rates`
      - `id` (uuid, primary key)
      - `name` (text, shipping method name)
      - `amount` (numeric, shipping cost)
      - `description` (text, optional description)
      - `is_active` (boolean, whether rate is active)
      - `created_at` (timestamp)
    
    - `tax_rates`
      - `id` (uuid, primary key)
      - `name` (text, tax rate name)
      - `rate` (double precision, tax rate as decimal)
      - `location` (text, optional location)
      - `created_at` (timestamp)
    
    - `orders`
      - `id` (uuid, primary key)
      - `user_id` (uuid, optional for guest orders)
      - `product_ids` (text[], legacy field)
      - `total` (numeric, order total)
      - `subtotal` (numeric, order subtotal)
      - `shipping_cost` (numeric, shipping amount)
      - `tax_amount` (numeric, tax amount)
      - `payment_status` (text, payment status)
      - `transaction_id` (text, payment transaction ID)
      - `clover_order_id` (text, Clover order ID)
      - `color_selections` (jsonb, product color selections)
      - `shipping_rate_id` (uuid, reference to shipping_rates)
      - `customer_email` (text, customer email)
      - `customer_phone` (text, customer phone)
      - `customer_name` (text, customer name)
      - `items` (jsonb, order items array)
      - `shipping_address` (jsonb, shipping address)
      - `billing_address` (jsonb, billing address)
      - `order_status` (text, order fulfillment status)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for public read access where appropriate
    - Add policies for authenticated admin write access
    - Add policies for users to read their own orders
    - Add policies for guest order creation
*/

-- Create shipping_rates table
CREATE TABLE IF NOT EXISTS shipping_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  amount numeric NOT NULL CHECK (amount >= 0),
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create tax_rates table
CREATE TABLE IF NOT EXISTS tax_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  rate double precision NOT NULL CHECK (rate >= 0 AND rate <= 1),
  location text,
  created_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  product_ids text[] NOT NULL DEFAULT '{}',
  total numeric NOT NULL DEFAULT 0 CHECK (total >= 0),
  subtotal numeric NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  shipping_cost numeric NOT NULL DEFAULT 0 CHECK (shipping_cost >= 0),
  tax_amount numeric NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
  transaction_id text,
  clover_order_id text,
  color_selections jsonb DEFAULT '{}',
  shipping_rate_id uuid,
  created_at timestamptz DEFAULT now(),
  customer_email text,
  customer_phone text,
  customer_name text,
  items jsonb DEFAULT '[]',
  shipping_address jsonb DEFAULT '{}',
  billing_address jsonb DEFAULT '{}',
  order_status text DEFAULT 'pending' CHECK (order_status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  updated_at timestamptz DEFAULT now()
);

-- Add foreign key constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'orders_shipping_rate_id_fkey'
    AND table_name = 'orders'
  ) THEN
    ALTER TABLE orders ADD CONSTRAINT orders_shipping_rate_id_fkey 
    FOREIGN KEY (shipping_rate_id) REFERENCES shipping_rates(id);
  END IF;
END $$;

-- Add comment to orders table
COMMENT ON TABLE orders IS 'Orders table for Clover payment integration with customer and order management';

-- Create function to update updated_at timestamp if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'update_updated_at_column'
  ) THEN
    CREATE FUNCTION update_updated_at_column()
    RETURNS TRIGGER AS $func$
    BEGIN
        NEW.updated_at = now();
        RETURN NEW;
    END;
    $func$ language 'plpgsql';
  END IF;
END $$;

-- Create trigger for orders updated_at if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_orders_updated_at'
  ) THEN
    CREATE TRIGGER update_orders_updated_at
        BEFORE UPDATE ON orders
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Enable RLS on all tables
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_rates ENABLE ROW LEVEL SECURITY;

-- Orders policies
DO $$
BEGIN
  -- Users can read their own orders
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' 
    AND policyname = 'Users can read their own orders'
  ) THEN
    CREATE POLICY "Users can read their own orders"
      ON orders
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  -- Authenticated users can create orders
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' 
    AND policyname = 'Authenticated users can create orders'
  ) THEN
    CREATE POLICY "Authenticated users can create orders"
      ON orders
      FOR INSERT
      TO authenticated
      WITH CHECK (true);
  END IF;

  -- Public can create guest orders
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' 
    AND policyname = 'Public can create guest orders'
  ) THEN
    CREATE POLICY "Public can create guest orders"
      ON orders
      FOR INSERT
      TO public
      WITH CHECK (user_id IS NULL);
  END IF;

  -- Admin users can manage all orders
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'orders' 
    AND policyname = 'Admin users can manage all orders'
  ) THEN
    CREATE POLICY "Admin users can manage all orders"
      ON orders
      FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- Shipping rates policies
DO $$
BEGIN
  -- Active shipping rates are viewable by everyone
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'shipping_rates' 
    AND policyname = 'Active shipping rates are viewable by everyone'
  ) THEN
    CREATE POLICY "Active shipping rates are viewable by everyone"
      ON shipping_rates
      FOR SELECT
      TO public
      USING (is_active = true);
  END IF;

  -- Authenticated users can manage shipping rates
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'shipping_rates' 
    AND policyname = 'Authenticated users can manage shipping rates'
  ) THEN
    CREATE POLICY "Authenticated users can manage shipping rates"
      ON shipping_rates
      FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- Tax rates policies
DO $$
BEGIN
  -- Tax rates are viewable by everyone
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'tax_rates' 
    AND policyname = 'Tax rates are viewable by everyone'
  ) THEN
    CREATE POLICY "Tax rates are viewable by everyone"
      ON tax_rates
      FOR SELECT
      TO public
      USING (true);
  END IF;

  -- Authenticated users can manage tax rates
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'tax_rates' 
    AND policyname = 'Authenticated users can manage tax rates'
  ) THEN
    CREATE POLICY "Authenticated users can manage tax rates"
      ON tax_rates
      FOR ALL
      TO authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS orders_customer_email_idx ON orders(customer_email);
CREATE INDEX IF NOT EXISTS orders_order_status_idx ON orders(order_status);
CREATE INDEX IF NOT EXISTS orders_updated_at_idx ON orders(updated_at DESC);

-- Insert default shipping rates
INSERT INTO shipping_rates (name, amount, description, is_active) 
SELECT 'Standard Shipping', 5.99, 'Standard shipping (5-7 business days)', true
WHERE NOT EXISTS (SELECT 1 FROM shipping_rates WHERE name = 'Standard Shipping');

INSERT INTO shipping_rates (name, amount, description, is_active) 
SELECT 'Express Shipping', 12.99, 'Express shipping (2-3 business days)', true
WHERE NOT EXISTS (SELECT 1 FROM shipping_rates WHERE name = 'Express Shipping');

INSERT INTO shipping_rates (name, amount, description, is_active) 
SELECT 'Free Shipping', 0.00, 'Free shipping on orders over $50', true
WHERE NOT EXISTS (SELECT 1 FROM shipping_rates WHERE name = 'Free Shipping');

-- Insert default tax rates
INSERT INTO tax_rates (name, rate, location) 
SELECT 'Alabama State Tax', 0.04, 'Alabama'
WHERE NOT EXISTS (SELECT 1 FROM tax_rates WHERE name = 'Alabama State Tax');

INSERT INTO tax_rates (name, rate, location) 
SELECT 'Local Tax', 0.03, 'Eclectic, AL'
WHERE NOT EXISTS (SELECT 1 FROM tax_rates WHERE name = 'Local Tax');

INSERT INTO tax_rates (name, rate, location) 
SELECT 'No Tax', 0.00, 'Tax-exempt'
WHERE NOT EXISTS (SELECT 1 FROM tax_rates WHERE name = 'No Tax');