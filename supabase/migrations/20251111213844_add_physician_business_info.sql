/*
  # Add Physician Business Information

  1. Changes
    - Add `business_name` column to user_profiles for physicians
    - Add `address_line1` column for street address
    - Add `address_line2` column for suite/unit
    - Add `city` column
    - Add `state` column
    - Add `zip_code` column
    - Add `latitude` column for map display
    - Add `longitude` column for map display

  2. Notes
    - These fields are optional and primarily used for physician profiles
    - Latitude and longitude enable map-based physician search
    - Address fields support multi-line addresses
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'business_name'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN business_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'address_line1'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN address_line1 text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'address_line2'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN address_line2 text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'city'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'state'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN state text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'zip_code'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN zip_code text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'latitude'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN latitude numeric(10, 8);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_profiles' AND column_name = 'longitude'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN longitude numeric(11, 8);
  END IF;
END $$;
