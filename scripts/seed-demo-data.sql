-- MediLink Demo Data Seeding Script
-- This script creates demo accounts and sample data for testing
-- WARNING: This is for development/demo purposes only!

-- Note: Auth users must be created through Supabase Auth API or Dashboard
-- This script assumes auth.users already exist with the following structure:
-- Patients: patient1@medilink.health through patient10@medilink.health
-- Physicians: physician1@medilink.health through physician10@medilink.health
-- Administrators: admin1@medilink.health through admin10@medilink.health

-- Insert Profiles for Patients (assumes auth users exist)
-- You'll need to replace the UUID values with actual auth.user IDs from your Supabase instance

-- Sample: Creating a profile for a patient
-- INSERT INTO profiles (id, email, full_name, role, phone, date_of_birth)
-- VALUES
--   ('UUID-FROM-AUTH-USERS', 'patient1@medilink.health', 'John Smith', 'patient', '555-0101', '1985-03-15'),
--   ('UUID-FROM-AUTH-USERS', 'patient2@medilink.health', 'Emma Johnson', 'patient', '555-0102', '1990-07-22');

-- Sample: Creating patient records
-- INSERT INTO patients (user_id, medical_record_number, blood_type, allergies, emergency_contact_name, emergency_contact_phone, insurance_provider, insurance_policy_number)
-- VALUES
--   ('UUID-FROM-PROFILES', 'MRN-001001', 'A+', ARRAY['Penicillin'], 'Jane Smith', '555-0201', 'Blue Cross', 'BC-12345'),
--   ('UUID-FROM-PROFILES', 'MRN-001002', 'O+', ARRAY['Peanuts'], 'Michael Johnson', '555-0202', 'Aetna', 'AE-67890');

-- Sample: Creating physician profiles and records
-- INSERT INTO profiles (id, email, full_name, role, phone)
-- VALUES
--   ('UUID-FROM-AUTH-USERS', 'physician1@medilink.health', 'Dr. Sarah Williams', 'physician', '555-1001'),
--   ('UUID-FROM-AUTH-USERS', 'physician2@medilink.health', 'Dr. Robert Chen', 'physician', '555-1002');

-- INSERT INTO physicians (user_id, license_number, specialty, department, npi_number)
-- VALUES
--   ('UUID-FROM-PROFILES', 'LIC-2024-001', 'Cardiology', 'Cardiovascular', '1234567890'),
--   ('UUID-FROM-PROFILES', 'LIC-2024-002', 'Neurology', 'Neuroscience', '1234567891');

-- Sample: Creating patient-physician assignments
-- INSERT INTO patient_physicians (patient_id, physician_id, is_primary)
-- VALUES
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', true);

-- Sample: Creating symptoms
-- INSERT INTO symptoms (patient_id, symptom_type, severity, description, recorded_at)
-- VALUES
--   ('PATIENT-UUID', 'Chest Pain', 7, 'Sharp pain in left chest area, occurring during physical activity', NOW() - INTERVAL '2 days'),
--   ('PATIENT-UUID', 'Shortness of Breath', 6, 'Difficulty breathing when climbing stairs', NOW() - INTERVAL '1 day');

-- Sample: Creating prescriptions
-- INSERT INTO prescriptions (patient_id, physician_id, medication_name, dosage, frequency, status, prescribed_date, expiry_date, refill_count)
-- VALUES
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'Lisinopril', '10mg', 'Once daily', 'active', NOW() - INTERVAL '30 days', NOW() + INTERVAL '335 days', 3),
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'Metformin', '500mg', 'Twice daily', 'active', NOW() - INTERVAL '60 days', NOW() + INTERVAL '305 days', 5);

-- Sample: Creating lab results
-- INSERT INTO lab_results (patient_id, physician_id, test_name, test_code, result_value, unit, reference_range, status, test_date)
-- VALUES
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'Blood Glucose', 'GLU', '110', 'mg/dL', '70-100', 'completed', NOW() - INTERVAL '7 days'),
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'Cholesterol Total', 'CHOL', '195', 'mg/dL', '<200', 'completed', NOW() - INTERVAL '7 days');

-- Sample: Creating messages
-- INSERT INTO messages (sender_id, recipient_id, subject, content, is_read, created_at)
-- VALUES
--   ('PHYSICIAN-UUID', 'PATIENT-UUID', 'Lab Results Available', 'Your recent lab results are now available for review. Please log in to view them.', false, NOW() - INTERVAL '1 day'),
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'Question about Medication', 'I have been experiencing some side effects from the new medication. Should I continue taking it?', false, NOW() - INTERVAL '2 hours');

-- Sample: Creating medical summaries
-- INSERT INTO medical_summaries (patient_id, physician_id, summary_type, content, source_data, generated_at, reviewed_by_physician)
-- VALUES
--   ('PATIENT-UUID', 'PHYSICIAN-UUID', 'visit',
--    'Patient presented with chest pain and shortness of breath. Physical examination revealed elevated blood pressure. EKG normal. Prescribed Lisinopril 10mg daily. Follow-up in 2 weeks.',
--    '{"chief_complaint": "Chest pain", "diagnosis": "Hypertension", "treatment": "Lisinopril 10mg daily"}',
--    NOW() - INTERVAL '14 days',
--    true);

-- For actual implementation, you would need to:
-- 1. Create auth users via Supabase Auth API
-- 2. Get the UUIDs from auth.users
-- 3. Insert profiles with those UUIDs
-- 4. Insert related patient/physician records
-- 5. Create relationships and sample data

-- Uncomment and customize the following function to automate demo data creation:
/*
CREATE OR REPLACE FUNCTION create_demo_data()
RETURNS void AS $$
BEGIN
  -- Your demo data creation logic here
  RAISE NOTICE 'Demo data created successfully';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
*/
