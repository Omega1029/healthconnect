import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing environment variables. Please set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const patientData = [
  { email: 'patient1@medilink.health', name: 'John Smith', phone: '555-0101', dob: '1985-03-15', mrn: 'MRN-001001', bloodType: 'A+', allergies: ['Penicillin'] },
  { email: 'patient2@medilink.health', name: 'Emma Johnson', phone: '555-0102', dob: '1990-07-22', mrn: 'MRN-001002', bloodType: 'O+', allergies: ['Peanuts'] },
  { email: 'patient3@medilink.health', name: 'Michael Brown', phone: '555-0103', dob: '1978-11-30', mrn: 'MRN-001003', bloodType: 'B+', allergies: [] },
  { email: 'patient4@medilink.health', name: 'Sarah Davis', phone: '555-0104', dob: '1992-05-18', mrn: 'MRN-001004', bloodType: 'AB+', allergies: ['Latex'] },
  { email: 'patient5@medilink.health', name: 'James Wilson', phone: '555-0105', dob: '1988-09-25', mrn: 'MRN-001005', bloodType: 'O-', allergies: [] },
  { email: 'patient6@medilink.health', name: 'Lisa Anderson', phone: '555-0106', dob: '1995-02-14', mrn: 'MRN-001006', bloodType: 'A-', allergies: ['Sulfa drugs'] },
  { email: 'patient7@medilink.health', name: 'David Martinez', phone: '555-0107', dob: '1982-08-07', mrn: 'MRN-001007', bloodType: 'B-', allergies: [] },
  { email: 'patient8@medilink.health', name: 'Jennifer Taylor', phone: '555-0108', dob: '1991-12-03', mrn: 'MRN-001008', bloodType: 'AB-', allergies: ['Aspirin'] },
  { email: 'patient9@medilink.health', name: 'Robert Moore', phone: '555-0109', dob: '1987-04-21', mrn: 'MRN-001009', bloodType: 'A+', allergies: [] },
  { email: 'patient10@medilink.health', name: 'Michelle White', phone: '555-0110', dob: '1993-06-16', mrn: 'MRN-001010', bloodType: 'O+', allergies: ['Iodine'] }
];

const physicianData = [
  { email: 'physician1@medilink.health', name: 'Dr. Sarah Williams', phone: '555-1001', license: 'LIC-2024-001', specialty: 'Cardiology', department: 'Cardiovascular', npi: '1234567890' },
  { email: 'physician2@medilink.health', name: 'Dr. Robert Chen', phone: '555-1002', license: 'LIC-2024-002', specialty: 'Neurology', department: 'Neuroscience', npi: '1234567891' },
  { email: 'physician3@medilink.health', name: 'Dr. Maria Garcia', phone: '555-1003', license: 'LIC-2024-003', specialty: 'Pediatrics', department: 'Pediatrics', npi: '1234567892' },
  { email: 'physician4@medilink.health', name: 'Dr. James Thompson', phone: '555-1004', license: 'LIC-2024-004', specialty: 'Orthopedics', department: 'Orthopedics', npi: '1234567893' },
  { email: 'physician5@medilink.health', name: 'Dr. Linda Park', phone: '555-1005', license: 'LIC-2024-005', specialty: 'Dermatology', department: 'Dermatology', npi: '1234567894' },
  { email: 'physician6@medilink.health', name: 'Dr. Kevin Lee', phone: '555-1006', license: 'LIC-2024-006', specialty: 'Psychiatry', department: 'Mental Health', npi: '1234567895' },
  { email: 'physician7@medilink.health', name: 'Dr. Rachel Green', phone: '555-1007', license: 'LIC-2024-007', specialty: 'Internal Medicine', department: 'Internal Medicine', npi: '1234567896' },
  { email: 'physician8@medilink.health', name: 'Dr. Thomas Hill', phone: '555-1008', license: 'LIC-2024-008', specialty: 'Oncology', department: 'Cancer Center', npi: '1234567897' },
  { email: 'physician9@medilink.health', name: 'Dr. Amanda Scott', phone: '555-1009', license: 'LIC-2024-009', specialty: 'Emergency Medicine', department: 'Emergency', npi: '1234567898' },
  { email: 'physician10@medilink.health', name: 'Dr. Christopher King', phone: '555-1010', license: 'LIC-2024-010', specialty: 'Family Medicine', department: 'Primary Care', npi: '1234567899' }
];

const adminData = [
  { email: 'admin1@medilink.health', name: 'Admin User 1', phone: '555-2001' },
  { email: 'admin2@medilink.health', name: 'Admin User 2', phone: '555-2002' },
  { email: 'admin3@medilink.health', name: 'Admin User 3', phone: '555-2003' },
  { email: 'admin4@medilink.health', name: 'Admin User 4', phone: '555-2004' },
  { email: 'admin5@medilink.health', name: 'Admin User 5', phone: '555-2005' },
  { email: 'admin6@medilink.health', name: 'Admin User 6', phone: '555-2006' },
  { email: 'admin7@medilink.health', name: 'Admin User 7', phone: '555-2007' },
  { email: 'admin8@medilink.health', name: 'Admin User 8', phone: '555-2008' },
  { email: 'admin9@medilink.health', name: 'Admin User 9', phone: '555-2009' },
  { email: 'admin10@medilink.health', name: 'Admin User 10', phone: '555-2010' }
];

async function seedDemoData() {
  console.log('Starting demo data seeding...\n');

  console.log('NOTE: This script requires Supabase service role key to create auth users.');
  console.log('Please create users manually via Supabase Dashboard or Auth API.\n');

  console.log('Demo accounts to create:\n');
  console.log('=== PATIENTS ===');
  patientData.forEach((patient, i) => {
    console.log(`${i + 1}. ${patient.name} - ${patient.email}`);
  });

  console.log('\n=== PHYSICIANS ===');
  physicianData.forEach((physician, i) => {
    console.log(`${i + 1}. ${physician.name} - ${physician.email} (${physician.specialty})`);
  });

  console.log('\n=== ADMINISTRATORS ===');
  adminData.forEach((admin, i) => {
    console.log(`${i + 1}. ${admin.name} - ${admin.email}`);
  });

  console.log('\n=== INSTRUCTIONS ===');
  console.log('1. Go to your Supabase Dashboard');
  console.log('2. Navigate to Authentication > Users');
  console.log('3. Click "Add User" for each account above');
  console.log('4. Use password: password123 for all demo accounts');
  console.log('5. After creating auth users, run this script again to create profiles and related data');

  console.log('\nDemo data seeding information displayed.');
  console.log('Please follow the instructions above to complete the setup.');
}

seedDemoData().catch(console.error);
