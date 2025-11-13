import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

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

    const results: any = {
      patient_physicians: 0,
      symptoms: 0,
      prescriptions: 0,
      lab_results: 0,
      messages: 0,
      medical_summaries: 0,
    };

    const { data: patients } = await supabase
      .from('user_profiles')
      .select('id, full_name')
      .eq('role', 'patient')
      .limit(50);

    const { data: physicians } = await supabase
      .from('user_profiles')
      .select('id, full_name')
      .eq('role', 'physician')
      .limit(10);

    if (!patients || !physicians || patients.length === 0 || physicians.length === 0) {
      throw new Error('No patients or physicians found. Run create-demo-accounts first.');
    }

    await supabase.from('medical_summaries').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('lab_results').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('prescriptions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('symptoms').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('patient_physicians').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    const patientPhysicians = [];
    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const physicianIndices = [
        (i * 3) % physicians.length,
        (i * 3 + 1) % physicians.length,
        (i * 3 + 2) % physicians.length,
      ];

      for (let j = 0; j < physicianIndices.length; j++) {
        const physicianIndex = physicianIndices[j];
        patientPhysicians.push({
          patient_id: patient.id,
          physician_id: physicians[physicianIndex].id,
          is_primary: j === 0,
          assigned_date: new Date(Date.now() - (j * 30 * 24 * 60 * 60 * 1000)).toISOString(),
        });
      }
    }

    const { error: patientPhysiciansError } = await supabase.from('patient_physicians').insert(patientPhysicians);
    if (patientPhysiciansError) {
      throw new Error(`Failed to insert patient-physician relationships: ${patientPhysiciansError.message}`);
    }
    results.patient_physicians = patientPhysicians.length;

    const symptoms = [];
    const symptomTypes = [
      'Headache', 'Fever', 'Cough', 'Fatigue', 'Chest Pain', 'Shortness of Breath',
      'Nausea', 'Dizziness', 'Back Pain', 'Joint Pain', 'Sore Throat', 'Runny Nose',
      'Stomach Pain', 'Muscle Aches', 'Loss of Appetite', 'Insomnia', 'Anxiety',
      'Depression', 'Rash', 'Sweating', 'Chills', 'Vomiting', 'Diarrhea', 'Constipation'
    ];

    const symptomDescriptions = [
      'mild and manageable',
      'moderate and affecting daily activities',
      'severe and requiring attention',
      'intermittent throughout the day',
      'persistent and worsening',
      'improving with rest',
      'triggered by physical activity',
      'worse in the morning',
      'worse at night'
    ];

    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const numSymptoms = 5 + (i % 8);
      for (let j = 0; j < numSymptoms; j++) {
        const daysAgo = Math.floor(j / 2);
        symptoms.push({
          patient_id: patient.id,
          symptom_type: symptomTypes[(i * 5 + j) % symptomTypes.length],
          severity: Math.min(10, Math.max(1, 3 + (j % 5) + Math.floor(Math.random() * 3))),
          description: `Patient experiencing ${symptomTypes[(i * 5 + j) % symptomTypes.length].toLowerCase()}, ${symptomDescriptions[j % symptomDescriptions.length]} for ${daysAgo + 1} days`,
          recorded_at: new Date(Date.now() - (daysAgo * 24 * 60 * 60 * 1000)).toISOString(),
        });
      }
    }

    const { error: symptomsError } = await supabase.from('symptoms').insert(symptoms);
    if (!symptomsError) results.symptoms = symptoms.length;

    const prescriptions = [];
    const medications = [
      { name: 'Lisinopril', dosage: '10mg', frequency: 'Once daily', condition: 'hypertension' },
      { name: 'Metformin', dosage: '500mg', frequency: 'Twice daily', condition: 'diabetes' },
      { name: 'Atorvastatin', dosage: '20mg', frequency: 'Once daily at bedtime', condition: 'high cholesterol' },
      { name: 'Levothyroxine', dosage: '75mcg', frequency: 'Once daily in the morning', condition: 'thyroid condition' },
      { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily', condition: 'hypertension' },
      { name: 'Omeprazole', dosage: '20mg', frequency: 'Once daily before meals', condition: 'acid reflux' },
      { name: 'Sertraline', dosage: '50mg', frequency: 'Once daily', condition: 'depression' },
      { name: 'Albuterol', dosage: '90mcg', frequency: 'As needed', condition: 'asthma' },
      { name: 'Gabapentin', dosage: '300mg', frequency: 'Three times daily', condition: 'nerve pain' },
      { name: 'Losartan', dosage: '50mg', frequency: 'Once daily', condition: 'hypertension' },
      { name: 'Simvastatin', dosage: '40mg', frequency: 'Once daily at bedtime', condition: 'high cholesterol' },
      { name: 'Furosemide', dosage: '40mg', frequency: 'Once daily', condition: 'fluid retention' },
      { name: 'Warfarin', dosage: '5mg', frequency: 'Once daily', condition: 'blood clots' },
      { name: 'Insulin Glargine', dosage: '20 units', frequency: 'Once daily at bedtime', condition: 'diabetes' },
      { name: 'Clopidogrel', dosage: '75mg', frequency: 'Once daily', condition: 'cardiovascular health' },
    ];

    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const physician = physicians[i % physicians.length];
      const numMeds = 2 + (i % 4);

      for (let j = 0; j < numMeds; j++) {
        const med = medications[(i * 3 + j) % medications.length];
        const weeksAgo = Math.floor((i * numMeds + j) / 5);

        prescriptions.push({
          patient_id: patient.id,
          physician_id: physician.id,
          medication_name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          status: j === 0 && i % 5 === 0 ? 'refill_requested' : 'active',
          prescribed_date: new Date(Date.now() - (weeksAgo * 7 * 24 * 60 * 60 * 1000)).toISOString(),
          expiry_date: new Date(Date.now() + ((90 - weeksAgo) * 24 * 60 * 60 * 1000)).toISOString(),
          refill_count: Math.floor(weeksAgo / 12),
          notes: `For management of ${med.condition}. ${j % 2 === 0 ? 'Take with food.' : 'Monitor for side effects.'}`,
        });
      }
    }

    const { error: prescriptionsError } = await supabase.from('prescriptions').insert(prescriptions);
    if (!prescriptionsError) results.prescriptions = prescriptions.length;

    const labResults = [];
    const tests = [
      { name: 'Hemoglobin', code: 'Hb', unit: 'g/dL', range: '13.5-17.5', baseline: 15, variance: 1.5 },
      { name: 'Hematocrit', code: 'Hct', unit: '%', range: '38.8-50.0', baseline: 44, variance: 3 },
      { name: 'White Blood Cell Count', code: 'WBC', unit: 'K/uL', range: '4.5-11.0', baseline: 7.5, variance: 1.5 },
      { name: 'Platelet Count', code: 'PLT', unit: 'K/uL', range: '150-400', baseline: 250, variance: 50 },
      { name: 'Iron', code: 'Fe', unit: 'mcg/dL', range: '60-170', baseline: 100, variance: 20 },
      { name: 'Ferritin', code: 'FER', unit: 'ng/mL', range: '20-250', baseline: 120, variance: 30 },
      { name: 'Lactic Acid', code: 'LAC', unit: 'mmol/L', range: '0.5-2.2', baseline: 1.2, variance: 0.4 },
      { name: 'Creatinine', code: 'CREAT', unit: 'mg/dL', range: '0.7-1.3', baseline: 1.0, variance: 0.15 },
      { name: 'Blood Urea Nitrogen', code: 'BUN', unit: 'mg/dL', range: '7-20', baseline: 13, variance: 3 },
      { name: 'Glucose', code: 'GLU', unit: 'mg/dL', range: '70-100', baseline: 85, variance: 10 },
      { name: 'Total Cholesterol', code: 'CHOL', unit: 'mg/dL', range: '<200', baseline: 180, variance: 20 },
      { name: 'LDL Cholesterol', code: 'LDL', unit: 'mg/dL', range: '<100', baseline: 90, variance: 15 },
      { name: 'HDL Cholesterol', code: 'HDL', unit: 'mg/dL', range: '>40', baseline: 55, variance: 8 },
      { name: 'Triglycerides', code: 'TRIG', unit: 'mg/dL', range: '<150', baseline: 120, variance: 20 },
      { name: 'C-Reactive Protein', code: 'CRP', unit: 'mg/L', range: '<3.0', baseline: 1.5, variance: 0.8 },
      { name: 'ALT', code: 'ALT', unit: 'U/L', range: '7-56', baseline: 25, variance: 8 },
      { name: 'Bilirubin', code: 'BILI', unit: 'mg/dL', range: '0.1-1.2', baseline: 0.6, variance: 0.2 },
    ];

    const patientTestAssignments = patients.map((patient, idx) => {
      const numTests = 3 + (idx % 2);
      const startIdx = (idx * 3) % tests.length;
      return tests.slice(startIdx, startIdx + numTests);
    });

    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const physician = physicians[i % physicians.length];
      const assignedTests = patientTestAssignments[i];

      for (let day = 0; day < 30; day++) {
        for (const test of assignedTests) {
          const variance = (Math.random() - 0.5) * 2 * test.variance;
          const trendEffect = (day - 15) * (test.variance * 0.05);
          const seasonalEffect = Math.sin(day / 7) * (test.variance * 0.3);
          const value = (test.baseline + variance + trendEffect + seasonalEffect).toFixed(test.unit === '%' ? 1 : 2);

          labResults.push({
            patient_id: patient.id,
            physician_id: physician.id,
            test_name: test.name,
            test_code: test.code,
            result_value: value,
            unit: test.unit,
            reference_range: test.range,
            status: day < 25 ? 'reviewed' : day < 28 ? 'completed' : 'pending',
            test_date: new Date(Date.now() - (day * 24 * 60 * 60 * 1000)).toISOString(),
            notes: day < 20 && day % 3 === 0 ? 'Results within normal range' : day % 5 === 0 ? 'Trending as expected' : null,
          });
        }
      }
    }

    const { error: labResultsError } = await supabase.from('lab_results').insert(labResults);
    if (!labResultsError) results.lab_results = labResults.length;

    const messages = [];
    const messageTemplates = [
      {
        subject: 'Lab Results Review Needed',
        patientContent: 'Hello Dr. {physician}, I noticed my recent lab results are posted. Could you please review them and let me know if there are any concerns? I want to make sure everything looks normal.',
        physicianContent: 'Dear {patient}, I have reviewed your recent lab results. Your hemoglobin and glucose levels look good. Please continue your current medication regimen. Let me know if you have any questions.'
      },
      {
        subject: 'Medication Refill Request',
        patientContent: 'Hello Dr. {physician}, I am running low on my {medication} prescription. Could you please approve a refill? I have been taking it as prescribed with no side effects.',
        physicianContent: 'Dear {patient}, Your prescription refill has been approved. You should receive a notification from the pharmacy within 24 hours. Continue taking it as directed.'
      },
      {
        subject: 'Follow-up Appointment Scheduling',
        patientContent: 'Hi Dr. {physician}, Per your recommendation during my last visit, I would like to schedule a follow-up appointment. What dates work best for you in the coming weeks?',
        physicianContent: 'Dear {patient}, Thank you for reaching out. Please contact our office at your earliest convenience to schedule your follow-up. We have several openings next week.'
      },
      {
        subject: 'New Symptoms Report',
        patientContent: 'Dr. {physician}, I have been experiencing some new symptoms over the past few days including {symptoms}. Should I be concerned, or is this something that can wait until my next appointment?',
        physicianContent: 'Dear {patient}, Thank you for letting me know. Based on what you described, I recommend scheduling an appointment this week so we can evaluate your symptoms properly.'
      },
      {
        subject: 'Prescription Side Effects Question',
        patientContent: 'Hello Dr. {physician}, I have been taking my {medication} as prescribed, but I have noticed {sideEffect}. Is this a normal side effect, or should I be concerned?',
        physicianContent: 'Dear {patient}, Thank you for reaching out. {sideEffect} can be a common side effect of {medication}. However, if it persists or worsens, please contact the office immediately.'
      },
      {
        subject: 'Test Results Question',
        patientContent: 'Dr. {physician}, I reviewed my recent test results and noticed my {testName} levels were {status}. Can you help me understand what this means for my treatment plan?',
        physicianContent: 'Dear {patient}, Your {testName} results are {status} but still within an acceptable range. We will continue to monitor this in your upcoming appointments. No changes needed at this time.'
      },
      {
        subject: 'Treatment Progress Update',
        patientContent: 'Hello Dr. {physician}, I wanted to update you on my progress. Since starting the new treatment plan, I have noticed {improvement}. Thank you for your care!',
        physicianContent: 'Dear {patient}, That is wonderful news! I am glad to hear you are responding well to the treatment. Please continue as directed and let me know if anything changes.'
      },
      {
        subject: 'Upcoming Appointment Preparation',
        patientContent: 'Dr. {physician}, I have an appointment scheduled with you next week. Is there anything I should prepare or bring with me? Any specific tests I should avoid before the visit?',
        physicianContent: 'Dear {patient}, Please bring your current medication list and be prepared to discuss any symptoms. No special preparation needed unless you have specific lab work scheduled.'
      }
    ];

    const medications = ['Lisinopril', 'Metformin', 'Atorvastatin', 'Levothyroxine', 'Amlodipine'];
    const symptoms = ['mild headaches and fatigue', 'occasional dizziness', 'trouble sleeping', 'digestive discomfort'];
    const sideEffects = ['mild nausea in the morning', 'slight dizziness when standing', 'dry mouth', 'occasional headaches'];
    const testNames = ['glucose', 'cholesterol', 'hemoglobin', 'creatinine'];
    const testStatuses = ['slightly elevated', 'a bit lower than last time', 'slightly higher'];
    const improvements = ['significant improvement in my energy levels', 'better control of my symptoms', 'fewer episodes of discomfort'];

    for (let i = 0; i < 150; i++) {
      const isPatientSending = i % 2 === 0;
      const patientIndex = Math.floor(i / 3) % patients.length;
      const patient = patients[patientIndex];

      const { data: patientPhysicianData } = await supabase
        .from('patient_physicians')
        .select('physician_id')
        .eq('patient_id', patient.id)
        .limit(1)
        .maybeSingle();

      const physicianId = patientPhysicianData?.physician_id || physicians[patientIndex % physicians.length].id;
      const physician = physicians.find(p => p.id === physicianId) || physicians[patientIndex % physicians.length];

      const template = messageTemplates[i % messageTemplates.length];

      let content = isPatientSending ? template.patientContent : template.physicianContent;
      content = content
        .replace('{physician}', physician.full_name)
        .replace('{patient}', patient.full_name)
        .replace('{medication}', medications[i % medications.length].name)
        .replace('{symptoms}', symptoms[i % symptoms.length])
        .replace('{sideEffect}', sideEffects[i % sideEffects.length])
        .replace('{testName}', testNames[i % testNames.length])
        .replace('{status}', testStatuses[i % testStatuses.length])
        .replace('{improvement}', improvements[i % improvements.length]);

      const hoursAgo = Math.floor(i / 2);
      messages.push({
        sender_id: isPatientSending ? patient.id : physician.id,
        recipient_id: isPatientSending ? physician.id : patient.id,
        subject: template.subject,
        content: content,
        is_read: i < 100,
        created_at: new Date(Date.now() - (hoursAgo * 60 * 60 * 1000)).toISOString(),
      });
    }

    const { error: messagesError } = await supabase.from('messages').insert(messages);
    if (!messagesError) results.messages = messages.length;

    const summaries = [];
    const summaryTypes = ['visit', 'period', 'condition'];
    
    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const physician = physicians[i % physicians.length];
      
      summaries.push({
        patient_id: patient.id,
        physician_id: physician.id,
        summary_type: summaryTypes[i % 3],
        content: `Medical summary for ${patient.full_name}:\n\n` +
          `Chief Complaint: ${['Routine checkup', 'Follow-up visit', 'New symptoms'][i % 3]}\n` +
          `Assessment: Patient presents in good general health. ${['Blood pressure within normal limits.', 'Lab results show improvement.', 'Symptoms responding well to treatment.'][i % 3]}\n` +
          `Plan: ${['Continue current medications.', 'Schedule follow-up in 3 months.', 'Adjust dosage as needed.'][i % 3]}`,
        source_data: {
          visit_date: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)).toISOString(),
          vitals: {
            blood_pressure: '120/80',
            heart_rate: 72 + (i % 10),
            temperature: 98.6,
          },
        },
        generated_at: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)).toISOString(),
        reviewed_by_physician: i < 7,
      });
    }

    const { error: summariesError } = await supabase.from('medical_summaries').insert(summaries);
    if (!summariesError) results.medical_summaries = summaries.length;

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Demo data seeded successfully',
        results,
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