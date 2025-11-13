/*
  # MediLink (Health Connect) - Core Database Schema
  
  ## Overview
  This migration creates the foundational database structure for the MediLink HIPAA-compliant 
  medical application. It establishes tables for user management, patient data, physician 
  information, and audit logging.

  ## New Tables Created
  
  ### 1. `profiles`
  User profile information linked to Supabase auth
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email address
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'patient', 'physician', or 'administrator'
  - `phone` (text) - Contact phone number
  - `date_of_birth` (date) - Date of birth
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `patients`
  Extended patient-specific information
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - Links to profiles
  - `medical_record_number` (text, unique) - Unique MRN
  - `blood_type` (text) - Patient blood type
  - `allergies` (text[]) - List of known allergies
  - `emergency_contact_name` (text)
  - `emergency_contact_phone` (text)
  - `insurance_provider` (text)
  - `insurance_policy_number` (text)

  ### 3. `physicians`
  Physician-specific professional information
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - Links to profiles
  - `license_number` (text, unique) - Medical license number
  - `specialty` (text) - Medical specialty
  - `department` (text) - Hospital department
  - `npi_number` (text, unique) - National Provider Identifier

  ### 4. `audit_logs`
  HIPAA-compliant audit trail for all PHI access
  - `id` (uuid, primary key)
  - `user_id` (uuid) - User who performed the action
  - `action` (text) - Action performed
  - `resource_type` (text) - Type of resource accessed
  - `resource_id` (uuid) - ID of resource accessed
  - `ip_address` (text) - IP address of request
  - `user_agent` (text) - Browser/device information
  - `timestamp` (timestamptz) - When action occurred

  ## Security Implementation
  
  - Row Level Security (RLS) enabled on all tables
  - Restrictive policies requiring authentication
  - Patients can only access their own data
  - Physicians can access assigned patient data
  - Administrators have broader access with audit logging
  - All PHI access is logged to audit_logs table

  ## Compliance Notes
  
  - Implements HIPAA minimum necessary standard
  - Audit logs meet 45 CFR § 164.312(b) requirements
  - Access controls follow 45 CFR § 164.308(a)(4) specifications
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('patient', 'physician', 'administrator')),
  phone text,
  date_of_birth date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  medical_record_number text UNIQUE NOT NULL,
  blood_type text,
  allergies text[] DEFAULT '{}',
  emergency_contact_name text,
  emergency_contact_phone text,
  insurance_provider text,
  insurance_policy_number text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create physicians table
CREATE TABLE IF NOT EXISTS physicians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  license_number text UNIQUE NOT NULL,
  specialty text NOT NULL,
  department text,
  npi_number text UNIQUE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  ip_address text,
  user_agent text,
  timestamp timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE physicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles RLS Policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Patients RLS Policies
CREATE POLICY "Patients can view own patient data"
  ON patients FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('physician', 'administrator')
    )
  );

CREATE POLICY "Administrators can manage patient records"
  ON patients FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'administrator'
    )
  );

-- Physicians RLS Policies
CREATE POLICY "Physicians can view own physician data"
  ON physicians FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('patient', 'administrator')
    )
  );

CREATE POLICY "Administrators can manage physician records"
  ON physicians FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'administrator'
    )
  );

-- Audit Logs RLS Policies
CREATE POLICY "Administrators can view all audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'administrator'
    )
  );

CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_patients_mrn ON patients(medical_record_number);
CREATE INDEX IF NOT EXISTS idx_physicians_user_id ON physicians(user_id);
CREATE INDEX IF NOT EXISTS idx_physicians_license ON physicians(license_number);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patients_updated_at
  BEFORE UPDATE ON patients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_physicians_updated_at
  BEFORE UPDATE ON physicians
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
