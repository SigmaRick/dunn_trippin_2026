/*
  # Update Tax Rates to 9% Total

  1. Tax Rate Updates
    - Alabama State Tax: 4%
    - Local Tax: 5%
    - Combined total: 9%

  2. Changes
    - Update existing tax rates or insert if they don't exist
    - Verify the total rate equals 9%
*/

-- Update Alabama State Tax to 4%
UPDATE tax_rates 
SET rate = 0.04 
WHERE name = 'Alabama State Tax';

-- Update Local Tax to 5% 
UPDATE tax_rates 
SET rate = 0.05 
WHERE name = 'Local Tax';

-- Insert the rates if they don't exist
INSERT INTO tax_rates (name, rate, location) 
SELECT 'Alabama State Tax', 0.04, 'Alabama'
WHERE NOT EXISTS (SELECT 1 FROM tax_rates WHERE name = 'Alabama State Tax');

INSERT INTO tax_rates (name, rate, location) 
SELECT 'Local Tax', 0.05, 'Eclectic, AL'
WHERE NOT EXISTS (SELECT 1 FROM tax_rates WHERE name = 'Local Tax');

-- Verify the total tax rate is 9%
DO $$
DECLARE
  total_rate numeric;
  rate_percentage text;
BEGIN
  SELECT SUM(rate) INTO total_rate 
  FROM tax_rates 
  WHERE name IN ('Alabama State Tax', 'Local Tax');
  
  rate_percentage := (total_rate * 100)::text || '%';
  
  IF total_rate = 0.09 THEN
    RAISE NOTICE 'SUCCESS: Total tax rate is now 9%% (Alabama: 4%% + Local: 5%%)';
  ELSE
    RAISE NOTICE 'WARNING: Total tax rate is %, expected 9%%', rate_percentage;
  END IF;
END $$;