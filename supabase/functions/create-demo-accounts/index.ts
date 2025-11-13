import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface DemoAccount {
  email: string;
  password: string;
  full_name: string;
  role: string;
  date_of_birth?: string;
  phone?: string;
  specialization?: string;
  license_number?: string;
  business_name?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  latitude?: number;
  longitude?: number;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const patientNames = [
      'John Smith', 'Emma Johnson', 'Michael Williams', 'Sophia Brown', 'James Jones',
      'Olivia Garcia', 'Robert Miller', 'Ava Davis', 'William Rodriguez', 'Isabella Martinez',
      'David Hernandez', 'Mia Lopez', 'Richard Gonzalez', 'Charlotte Wilson', 'Joseph Anderson',
      'Amelia Thomas', 'Thomas Taylor', 'Harper Moore', 'Charles Jackson', 'Evelyn Martin',
      'Christopher Lee', 'Abigail Perez', 'Daniel Thompson', 'Emily White', 'Matthew Harris',
      'Elizabeth Sanchez', 'Anthony Clark', 'Sofia Ramirez', 'Mark Lewis', 'Avery Robinson',
      'Donald Walker', 'Ella Young', 'Steven Allen', 'Scarlett King', 'Paul Wright',
      'Grace Lopez', 'Andrew Scott', 'Chloe Green', 'Joshua Adams', 'Victoria Baker',
      'Kenneth Nelson', 'Zoey Hill', 'Kevin Ramirez', 'Lily Campbell', 'Brian Mitchell',
      'Hannah Roberts', 'George Carter', 'Nora Phillips', 'Edward Evans', 'Lillian Turner'
    ];

    const demoAccounts: DemoAccount[] = [
      // Patients
      ...Array.from({ length: 50 }, (_, i) => ({
        email: `patient${i + 1}@demo.com`,
        password: 'demo123456',
        full_name: patientNames[i],
        role: 'patient',
        date_of_birth: new Date(1950 + Math.floor(i / 2), (i % 12), (i % 28) + 1).toISOString().split('T')[0],
        phone: `+1-555-${String(1000 + i).padStart(4, '0')}`,
      })),
      // Physicians
      {
        email: 'physician1@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Sarah Johnson',
        role: 'physician',
        phone: '+1-555-0201',
        specialization: 'Cardiology',
        license_number: 'MD-001001',
        business_name: 'Heart Health Medical Center',
        address_line1: '123 Medical Plaza Dr',
        address_line2: 'Suite 200',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94102',
        latitude: 37.7749,
        longitude: -122.4194,
      },
      {
        email: 'physician2@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Michael Chen',
        role: 'physician',
        phone: '+1-555-0202',
        specialization: 'Family Medicine',
        license_number: 'MD-001002',
        business_name: 'Chen Family Practice',
        address_line1: '456 Oak Street',
        address_line2: '',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94103',
        latitude: 37.7699,
        longitude: -122.4194,
      },
      {
        email: 'physician3@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Emily Rodriguez',
        role: 'physician',
        phone: '+1-555-0203',
        specialization: 'Internal Medicine',
        license_number: 'MD-001003',
        business_name: 'Bay Area Internal Medicine',
        address_line1: '789 Mission Street',
        address_line2: 'Floor 3',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94105',
        latitude: 37.7849,
        longitude: -122.4094,
      },
      {
        email: 'physician4@demo.com',
        password: 'demo123456',
        full_name: 'Dr. David Kim',
        role: 'physician',
        phone: '+1-555-0204',
        specialization: 'Pediatrics',
        license_number: 'MD-001004',
        business_name: 'Kids First Pediatric Clinic',
        address_line1: '321 Market Street',
        address_line2: 'Suite 150',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94104',
        latitude: 37.7649,
        longitude: -122.4294,
      },
      {
        email: 'physician5@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Jennifer Williams',
        role: 'physician',
        phone: '+1-555-0205',
        specialization: 'General Practice',
        license_number: 'MD-001005',
        business_name: 'Williams Primary Care',
        address_line1: '555 California Street',
        address_line2: '',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94108',
        latitude: 37.7929,
        longitude: -122.4094,
      },
      {
        email: 'physician6@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Robert Taylor',
        role: 'physician',
        phone: '+1-555-0206',
        specialization: 'Cardiology',
        license_number: 'MD-001006',
        business_name: 'Cardiovascular Specialists Group',
        address_line1: '888 Howard Street',
        address_line2: 'Suite 400',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94103',
        latitude: 37.7779,
        longitude: -122.4014,
      },
      {
        email: 'physician7@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Lisa Anderson',
        role: 'physician',
        phone: '+1-555-0207',
        specialization: 'Family Medicine',
        license_number: 'MD-001007',
        business_name: 'Anderson Family Health',
        address_line1: '222 Sutter Street',
        address_line2: '',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94108',
        latitude: 37.7899,
        longitude: -122.4074,
      },
      {
        email: 'physician8@demo.com',
        password: 'demo123456',
        full_name: 'Dr. James Martinez',
        role: 'physician',
        phone: '+1-555-0208',
        specialization: 'Internal Medicine',
        license_number: 'MD-001008',
        business_name: 'Martinez Internal Medicine Associates',
        address_line1: '100 Van Ness Avenue',
        address_line2: 'Suite 500',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94102',
        latitude: 37.7779,
        longitude: -122.4194,
      },
      {
        email: 'physician9@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Maria Garcia',
        role: 'physician',
        phone: '+1-555-0209',
        specialization: 'Pediatrics',
        license_number: 'MD-001009',
        business_name: 'Garcia Pediatric Care Center',
        address_line1: '777 Folsom Street',
        address_line2: '',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94107',
        latitude: 37.7819,
        longitude: -122.3994,
      },
      {
        email: 'physician10@demo.com',
        password: 'demo123456',
        full_name: 'Dr. Thomas Brown',
        role: 'physician',
        phone: '+1-555-0210',
        specialization: 'General Practice',
        license_number: 'MD-001010',
        business_name: 'Brown Medical Group',
        address_line1: '999 Bush Street',
        address_line2: 'Suite 250',
        city: 'San Francisco',
        state: 'CA',
        zip_code: '94109',
        latitude: 37.7889,
        longitude: -122.4144,
      },
      // Admins
      ...Array.from({ length: 10 }, (_, i) => ({
        email: `admin${i + 1}@demo.com`,
        password: 'demo123456',
        full_name: `Admin ${i + 1} User`,
        role: 'admin',
        phone: `+1-555-030${i}`,
      })),
    ];

    const results = [];
    const errors = [];

    for (const account of demoAccounts) {
      try {
        // Check if user already exists
        const { data: existingUser } = await supabase.auth.admin.listUsers();
        const userExists = existingUser?.users.some(u => u.email === account.email);

        if (userExists) {
          results.push({ email: account.email, status: 'already_exists' });
          continue;
        }

        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: account.email,
          password: account.password,
          email_confirm: true,
        });

        if (authError) throw authError;

        // Create user profile
        const { error: profileError } = await supabase.from('user_profiles').insert({
          id: authData.user.id,
          role: account.role,
          full_name: account.full_name,
          date_of_birth: account.date_of_birth || null,
          phone: account.phone || null,
          specialization: account.specialization || null,
          license_number: account.license_number || null,
          business_name: account.business_name || null,
          address_line1: account.address_line1 || null,
          address_line2: account.address_line2 || null,
          city: account.city || null,
          state: account.state || null,
          zip_code: account.zip_code || null,
          latitude: account.latitude || null,
          longitude: account.longitude || null,
        });

        if (profileError) throw profileError;

        results.push({ email: account.email, status: 'created' });
      } catch (err: any) {
        errors.push({ email: account.email, error: err.message });
      }
    }

    // Create patient-physician assignments
    const { data: patients } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('role', 'patient')
      .limit(50);

    const { data: physicians } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('role', 'physician')
      .limit(10);

    if (patients && physicians && patients.length > 0 && physicians.length > 0) {
      const assignments = patients.map((patient, idx) => ({
        patient_id: patient.id,
        physician_id: physicians[idx % physicians.length].id,
        is_primary: true,
      }));

      await supabase.from('patient_physicians').upsert(assignments, {
        onConflict: 'patient_id,physician_id',
        ignoreDuplicates: true,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        created: results.filter(r => r.status === 'created').length,
        existing: results.filter(r => r.status === 'already_exists').length,
        errors: errors.length,
        details: { results, errors },
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});