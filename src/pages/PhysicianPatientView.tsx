import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Profile, Prescription, LabResult, Message, Symptom, PatientWithProfile } from '../lib/supabase';
import {
  ArrowLeft,
  User,
  Activity,
  FileText,
  Pill,
  MessageSquare,
  AlertTriangle,
  Menu,
  X
} from 'lucide-react';

export default function PhysicianPatientView() {
  const { profile } = useAuth();
  const [patients, setPatients] = useState<PatientWithProfile[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<PatientWithProfile | null>(null);
  const [patientPrescriptions, setPatientPrescriptions] = useState<Prescription[]>([]);
  const [patientLabResults, setPatientLabResults] = useState<LabResult[]>([]);
  const [patientSymptoms, setPatientSymptoms] = useState<Symptom[]>([]);
  const [patientMessages, setPatientMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);

  useEffect(() => {
    loadPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      loadPatientData(selectedPatient.id);
    }
  }, [selectedPatient]);

  const loadPatients = async () => {
    try {
      if (!profile?.id) return;

      const { data: patientPhysicians } = await supabase
        .from('patient_physicians')
        .select('patient_id')
        .eq('physician_id', profile.id);

      if (!patientPhysicians || patientPhysicians.length === 0) {
        setLoading(false);
        return;
      }

      const patientIds = patientPhysicians.map(pp => pp.patient_id);

      const { data: patientProfiles } = await supabase
        .from('user_profiles')
        .select('*')
        .in('id', patientIds)
        .eq('role', 'patient');

      setPatients(patientProfiles || []);

      if (patientProfiles && patientProfiles.length > 0) {
        setSelectedPatient(patientProfiles[0]);
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientData = async (patientId: string) => {
    try {
      const [prescriptionsRes, labResultsRes, symptomsRes, messagesRes] = await Promise.all([
        supabase
          .from('prescriptions')
          .select('*')
          .eq('patient_id', patientId)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('lab_results')
          .select('*')
          .eq('patient_id', patientId)
          .order('test_date', { ascending: false })
          .limit(10),
        supabase
          .from('symptoms')
          .select('*')
          .eq('patient_id', patientId)
          .order('recorded_at', { ascending: false })
          .limit(10),
        supabase
          .from('messages')
          .select('*')
          .or(`sender_id.eq.${patientId},recipient_id.eq.${patientId}`)
          .order('created_at', { ascending: false })
          .limit(10)
      ]);

      setPatientPrescriptions(prescriptionsRes.data || []);
      setPatientLabResults(labResultsRes.data || []);
      setPatientSymptoms(symptomsRes.data || []);
      setPatientMessages(messagesRes.data || []);
    } catch (error) {
      console.error('Error loading patient data:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No patients assigned</p>
          <button
            onClick={() => window.location.href = '/physician'}
            className="mt-4 text-blue-600 hover:text-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex">
      <button
        onClick={() => setShowSidebar(true)}
        className="fixed top-4 left-4 z-30 p-2 bg-white border border-gray-300 rounded-lg shadow-md hover:bg-gray-50 lg:hidden"
      >
        <Menu className="w-6 h-6 text-gray-700" />
      </button>

      {showSidebar && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setShowSidebar(false)}
        ></div>
      )}

      <div className={`w-64 bg-gray-50 border-r border-gray-200 p-4 overflow-y-auto ${
        showSidebar ? 'fixed left-0 top-0 h-full z-50 lg:relative' : 'hidden lg:block'
      }`}>
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => window.location.href = '/physician'}
              className="flex items-center text-sm text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </button>
            <button
              onClick={() => setShowSidebar(false)}
              className="p-1 hover:bg-gray-200 rounded lg:hidden"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">My Patients</h2>
          <p className="text-xs text-gray-600 mt-1">{patients.length} total</p>
        </div>

        <div className="space-y-2">
          {patients.map((patient) => (
            <button
              key={patient.id}
              onClick={() => {
                setSelectedPatient(patient);
                setShowSidebar(false);
              }}
              className={`w-full text-left p-3 rounded-lg transition ${
                selectedPatient?.id === patient.id
                  ? 'bg-blue-100 border-2 border-blue-500'
                  : 'bg-white border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {patient.full_name}
                  </p>
                  <p className="text-xs text-gray-600 truncate">
                    {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'No DOB'}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {selectedPatient && (
          <div className="max-w-5xl mx-auto p-6">
            <div className="mb-6">
              <div className="flex items-center space-x-4 mb-2">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{selectedPatient.full_name}</h1>
                  <p className="text-sm text-gray-600">
                    {selectedPatient.date_of_birth ? `DOB: ${new Date(selectedPatient.date_of_birth).toLocaleDateString()}` : 'No date of birth on file'}
                  </p>
                </div>
              </div>
              {selectedPatient.phone && (
                <p className="text-sm text-gray-600 ml-20">Phone: {selectedPatient.phone}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Pill className="w-5 h-5 mr-2 text-blue-600" />
                    Prescriptions
                  </h2>
                  <span className="text-sm text-gray-600">{patientPrescriptions.length} total</span>
                </div>
                <div className="space-y-3">
                  {patientPrescriptions.length === 0 ? (
                    <p className="text-sm text-gray-500">No prescriptions</p>
                  ) : (
                    patientPrescriptions.map((rx) => (
                      <div key={rx.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium text-gray-900">{rx.medication_name}</p>
                        <p className="text-sm text-gray-600">{rx.dosage}, {rx.frequency}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            rx.status === 'active' ? 'bg-green-100 text-green-700' :
                            rx.status === 'refill_requested' ? 'bg-orange-100 text-orange-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {rx.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            Refills: {rx.refill_count}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-cyan-600" />
                    Lab Results
                  </h2>
                  <span className="text-sm text-gray-600">{patientLabResults.length} total</span>
                </div>
                <div className="space-y-3">
                  {patientLabResults.length === 0 ? (
                    <p className="text-sm text-gray-500">No lab results</p>
                  ) : (
                    patientLabResults.map((lab) => (
                      <div key={lab.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium text-gray-900">{lab.test_name}</p>
                        <p className="text-sm text-gray-600">
                          {lab.result_value} {lab.unit}
                        </p>
                        {lab.reference_range && (
                          <p className="text-xs text-gray-500">Range: {lab.reference_range}</p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            lab.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                            lab.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {lab.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(lab.test_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-orange-600" />
                    Symptoms
                  </h2>
                  <span className="text-sm text-gray-600">{patientSymptoms.length} recent</span>
                </div>
                <div className="space-y-3">
                  {patientSymptoms.length === 0 ? (
                    <p className="text-sm text-gray-500">No symptoms recorded</p>
                  ) : (
                    patientSymptoms.map((symptom) => (
                      <div key={symptom.id} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900">{symptom.symptom_type}</p>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            symptom.severity >= 7 ? 'bg-red-100 text-red-700' :
                            symptom.severity >= 4 ? 'bg-orange-100 text-orange-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {symptom.severity}/10
                          </span>
                        </div>
                        {symptom.description && (
                          <p className="text-sm text-gray-600 mb-2">{symptom.description}</p>
                        )}
                        <p className="text-xs text-gray-500">
                          {new Date(symptom.recorded_at).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2 text-green-600" />
                    Messages
                  </h2>
                  <span className="text-sm text-gray-600">{patientMessages.length} total</span>
                </div>
                <div className="space-y-3">
                  {patientMessages.length === 0 ? (
                    <p className="text-sm text-gray-500">No messages</p>
                  ) : (
                    patientMessages.map((msg) => (
                      <div key={msg.id} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium text-gray-900 text-sm mb-1">{msg.subject}</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{msg.content}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            msg.is_read ? 'bg-gray-100 text-gray-600' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {msg.is_read ? 'Read' : 'Unread'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(msg.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
