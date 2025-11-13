/*
  # Create Insurance and Payment Information Table

  1. New Tables
    - `insurance_payment_info`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to user_profiles)
      - `insurance_provider` (text)
      - `policy_number` (text)
      - `group_number` (text)
      - `policy_holder_name` (text)
      - `policy_holder_dob` (date)
      - `relationship_to_holder` (text)
      - `card_image_front` (text, URL to image)
      - `card_image_back` (text, URL to image)
      - `coverage_start_date` (date)
      - `coverage_end_date` (date)
      - `copay_amount` (numeric)
      - `deductible_amount` (numeric)
      - `is_primary` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `insurance_payment_info` table
    - Add policy for users to view their own insurance information
    - Add policy for users to insert their own insurance information
    - Add policy for users to update their own insurance information
    - Add policy for physicians to view their patients' insurance information
*/

CREATE TABLE IF NOT EXISTS insurance_payment_info (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE NOT NULL,
  insurance_provider text,
  policy_number text,
  group_number text,
  policy_holder_name text,
  policy_holder_dob date,
  relationship_to_holder text DEFAULT 'Self',
  card_image_front text,
  card_image_back text,
  coverage_start_date date,
  coverage_end_date date,
  copay_amount numeric(10, 2),
  deductible_amount numeric(10, 2),
  is_primary boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE insurance_payment_info ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own insurance info"
  ON insurance_payment_info FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own insurance info"
  ON insurance_payment_info FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own insurance info"
  ON insurance_payment_info FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Physicians can view patients insurance info"
  ON insurance_payment_info FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM patient_physicians pp
      INNER JOIN user_profiles up ON up.id = auth.uid()
      WHERE pp.patient_id = insurance_payment_info.user_id
      AND pp.physician_id = auth.uid()
      AND up.role = 'physician'
    )
  );

CREATE INDEX IF NOT EXISTS idx_insurance_payment_info_user_id ON insurance_payment_info(user_id);
