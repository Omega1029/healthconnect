import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  role: 'patient' | 'physician' | 'admin';
  full_name: string;
  phone?: string;
  date_of_birth?: string;
  license_number?: string;
  specialization?: string;
  business_name?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
};

export type Patient = {
  id: string;
  user_id: string;
  medical_record_number: string;
  blood_type?: string;
  allergies?: string[];
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  insurance_provider?: string;
  insurance_policy_number?: string;
  created_at: string;
  updated_at: string;
};

export type Physician = {
  id: string;
  user_id: string;
  license_number: string;
  specialty: string;
  department?: string;
  npi_number?: string;
  created_at: string;
  updated_at: string;
};

export type Symptom = {
  id: string;
  patient_id: string;
  symptom_type: string;
  severity: number;
  description?: string;
  recorded_at: string;
  created_at: string;
};

export type Prescription = {
  id: string;
  patient_id: string;
  physician_id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  status: 'active' | 'refill_requested' | 'approved' | 'denied' | 'expired';
  prescribed_date: string;
  expiry_date?: string;
  refill_count: number;
  notes?: string;
  created_at: string;
  updated_at: string;
};

export type LabResult = {
  id: string;
  patient_id: string;
  physician_id: string;
  test_name: string;
  test_code?: string;
  result_value: string;
  unit?: string;
  reference_range?: string;
  status: 'pending' | 'completed' | 'reviewed';
  test_date: string;
  notes?: string;
  created_at: string;
};

export type Message = {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject: string;
  content: string;
  is_read: boolean;
  parent_message_id?: string;
  created_at: string;
  sender?: {
    full_name: string;
    role: string;
  };
};

export type MedicalSummary = {
  id: string;
  patient_id: string;
  physician_id: string;
  summary_type: 'visit' | 'period' | 'condition';
  content: string;
  source_data?: any;
  generated_at: string;
  reviewed_by_physician: boolean;
};

export type InsurancePaymentInfo = {
  id: string;
  user_id: string;
  insurance_provider?: string;
  policy_number?: string;
  group_number?: string;
  policy_holder_name?: string;
  policy_holder_dob?: string;
  relationship_to_holder?: string;
  card_image_front?: string;
  card_image_back?: string;
  coverage_start_date?: string;
  coverage_end_date?: string;
  copay_amount?: number;
  deductible_amount?: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
};

export type PatientWithProfile = Profile & {
  patient_id?: string;
};
