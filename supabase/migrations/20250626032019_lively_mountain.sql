/*
  # Create products table for Dunn Trippin' Apparel

  1. New Tables
    - `products`
      - `id` (uuid, primary key)
      - `name` (text, product name)
      - `description` (text, product description)
      - `price` (numeric, product price)
      - `gender` (text, Men/Women/Children)
      - `sizes` (text[], array of available sizes)
      - `image_url` (text, URL of product image)
      - `category` (text, product category)
      - `is_best_seller` (boolean, best seller status)
      - `created_at` (timestamptz, auto-generated)

  2. Security
    - Enable RLS on `products` table
    - Add policy for public read access
    - Add policy for authenticated admin write access
*/

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  gender text NOT NULL CHECK (gender IN ('Men', 'Women', 'Children')),
  sizes text[] NOT NULL DEFAULT '{}',
  image_url text NOT NULL,
  category text NOT NULL,
  is_best_seller boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Allow public read access to products
CREATE POLICY "Products are viewable by everyone"
  ON products
  FOR SELECT
  TO public
  USING (true);

-- Allow authenticated users to insert, update, and delete products
CREATE POLICY "Authenticated users can manage products"
  ON products
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Insert sample products data
INSERT INTO products (name, description, price, gender, sizes, image_url, category, is_best_seller) VALUES
  ('Recovery Strong Tee', 'Comfortable cotton t-shirt with inspiring recovery message. Perfect for daily wear and showing your strength.', 24.99, 'Men', ARRAY['S', 'M', 'L', 'XL', 'XXL'], 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', 't-shirts', true),
  ('Eccentric Vibes Hoodie', 'Cozy hoodie with unique eccentric design. Stand out from the crowd with this bold statement piece.', 49.99, 'Women', ARRAY['XS', 'S', 'M', 'L', 'XL'], 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop', 'hoodies', true),
  ('Journey Tank Top', 'Lightweight tank top celebrating the recovery journey. Perfect for workouts or casual wear.', 19.99, 'Women', ARRAY['XS', 'S', 'M', 'L', 'XL'], 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=400&fit=crop', 'tank-tops', false),
  ('Bold Recovery Sweatshirt', 'Premium sweatshirt with bold recovery-themed graphics. Comfort meets inspiration.', 39.99, 'Men', ARRAY['S', 'M', 'L', 'XL', 'XXL'], 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=400&fit=crop', 'sweatshirts', true),
  ('Unique Style Dress', 'Eccentric dress design that celebrates individuality. Perfect for making a statement.', 54.99, 'Women', ARRAY['XS', 'S', 'M', 'L', 'XL'], 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=400&fit=crop', 'dresses', false),
  ('Recovery Warrior Polo', 'Professional polo shirt with subtle recovery messaging. Great for work or casual occasions.', 34.99, 'Men', ARRAY['S', 'M', 'L', 'XL', 'XXL'], 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=400&fit=crop', 'polos', true),
  ('Little Warrior Tee', 'Adorable children''s t-shirt with positive messaging. Soft, comfortable, and inspiring.', 16.99, 'Children', ARRAY['2T', '4T', '6', '8', '10', '12'], 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400&h=400&fit=crop', 't-shirts', true),
  ('Eccentric Spirit Cardigan', 'Unique cardigan with eccentric patterns. Layer up with style and personality.', 59.99, 'Women', ARRAY['XS', 'S', 'M', 'L', 'XL'], 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop', 'cardigans', false),
  ('Strength Graphic Tee', 'Bold graphic tee celebrating inner strength. Made from premium cotton for lasting comfort.', 26.99, 'Men', ARRAY['S', 'M', 'L', 'XL', 'XXL'], 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop', 't-shirts', true),
  ('Little Explorer Hoodie', 'Cozy children''s hoodie with fun, eccentric design. Perfect for little adventurers.', 29.99, 'Children', ARRAY['2T', '4T', '6', '8', '10', '12'], 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=400&h=400&fit=crop', 'hoodies', false);