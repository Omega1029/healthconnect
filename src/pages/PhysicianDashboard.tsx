import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Prescription, LabResult, Message, Symptom, PatientWithProfile } from '../lib/supabase';
import {
  Activity,
  Users,
  FileText,
  MessageSquare,
  AlertCircle,
  LogOut,
  CheckCircle,
  XCircle,
  Menu,
  X,
  User as UserIcon
} from 'lucide-react';

export default function PhysicianDashboard() {
  const { profile, signOut } = useAuth();
  const [refillRequests, setRefillRequests] = useState<Prescription[]>([]);
  const [recentSymptoms, setRecentSymptoms] = useState<Symptom[]>([]);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientCount, setPatientCount] = useState(0);
  const [showSideMenu, setShowSideMenu] = useState(false);
  const [patients, setPatients] = useState<PatientWithProfile[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      if (!profile?.id) return;

      const patientsRes = await supabase
        .from('patient_physicians')
        .select('patient_id')
        .eq('physician_id', profile.id);

      const patientIds = patientsRes.data?.map(p => p.patient_id) || [];

      if (patientIds.length > 0) {
        const { data: patientProfiles } = await supabase
          .from('user_profiles')
          .select('*')
          .in('id', patientIds)
          .eq('role', 'patient');
        setPatients(patientProfiles || []);
      }

      const [refillsRes, symptomsRes, labResultsRes, messagesRes] = await Promise.all([
        supabase.from('prescriptions').select('*').eq('physician_id', profile.id).eq('status', 'refill_requested').order('created_at', { ascending: false }),
        patientIds.length > 0
          ? supabase.from('symptoms').select('*').in('patient_id', patientIds).gte('severity', 7).order('recorded_at', { ascending: false }).limit(10)
          : Promise.resolve({ data: [] }),
        patientIds.length > 0
          ? supabase.from('lab_results').select('*').in('patient_id', patientIds).eq('status', 'pending').order('test_date', { ascending: false }).limit(10)
          : Promise.resolve({ data: [] }),
        supabase
          .from('messages')
          .select(`
            *,
            sender:user_profiles!sender_id(
              full_name,
              role
            )
          `)
          .eq('recipient_id', profile.id)
          .eq('is_read', false)
          .order('created_at', { ascending: false })
          .limit(5)
      ]);

      setRefillRequests(refillsRes.data || []);
      setRecentSymptoms(symptomsRes.data || []);
      setLabResults(labResultsRes.data || []);
      setMessages(messagesRes.data || []);
      setPatientCount(patientIds.length);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefillApproval = async (prescriptionId: string, approve: boolean) => {
    try {
      const { error } = await supabase
        .from('prescriptions')
        .update({
          status: approve ? 'approved' : 'denied',
          refill_count: approve ? supabase.rpc('increment', { x: 1 }) : undefined
        })
        .eq('id', prescriptionId);

      if (error) throw error;
      loadDashboardData();
    } catch (error) {
      console.error('Error processing refill:', error);
    }
  };

  const handleLabReview = async (labResultId: string) => {
    try {
      const { error } = await supabase
        .from('lab_results')
        .update({ status: 'reviewed' })
        .eq('id', labResultId);

      if (error) throw error;
      loadDashboardData();
    } catch (error) {
      console.error('Error reviewing lab result:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <button
              onClick={() => setShowSideMenu(true)}
              className="p-2 mr-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Activity className="w-8 h-8 text-blue-600 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">HealthConnect</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">Dr. {profile?.full_name}</span>
            <button
              onClick={signOut}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Physician Dashboard</h2>
          <p className="text-gray-600">Monitor and manage patient care</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">My Patients</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{patientCount}</p>
              </div>
              <div className="bg-blue-100 rounded-full p-3">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Refill Requests</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{refillRequests.length}</p>
              </div>
              <div className="bg-orange-100 rounded-full p-3">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer hover:shadow-md transition"
            onClick={() => window.location.href = '/physician/lab-results'}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Labs</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{labResults.length}</p>
              </div>
              <div className="bg-cyan-100 rounded-full p-3">
                <FileText className="w-6 h-6 text-cyan-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unread Messages</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{messages.length}</p>
              </div>
              <div className="bg-green-100 rounded-full p-3">
                <MessageSquare className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Refill Requests</h3>
              <AlertCircle className="w-5 h-5 text-gray-400" />
            </div>
            {refillRequests.length === 0 ? (
              <p className="text-gray-500 text-sm">No pending refill requests</p>
            ) : (
              <div className="space-y-3">
                {refillRequests.map((prescription) => (
                  <div key={prescription.id} className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                    <div className="mb-3">
                      <p className="font-semibold text-gray-900">{prescription.medication_name}</p>
                      <p className="text-sm text-gray-600">{prescription.dosage}, {prescription.frequency}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        Refills: {prescription.refill_count} | Requested: {new Date(prescription.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRefillApproval(prescription.id, true)}
                        className="flex-1 flex items-center justify-center px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleRefillApproval(prescription.id, false)}
                        className="flex-1 flex items-center justify-center px-3 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Deny
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">High Severity Symptoms</h3>
              <AlertCircle className="w-5 h-5 text-red-500" />
            </div>
            {recentSymptoms.length === 0 ? (
              <p className="text-gray-500 text-sm">No high severity symptoms</p>
            ) : (
              <div className="space-y-3">
                {recentSymptoms.map((symptom) => (
                  <div key={symptom.id} className="p-4 bg-red-50 rounded-lg border-l-4 border-red-500">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-900">{symptom.symptom_type}</p>
                        <p className="text-sm text-gray-600 mt-1">{symptom.description}</p>
                      </div>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">
                        {symptom.severity}/10
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(symptom.recorded_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Pending Lab Results</h3>
              <FileText className="w-5 h-5 text-gray-400" />
            </div>
            {labResults.length === 0 ? (
              <p className="text-gray-500 text-sm">No pending lab results</p>
            ) : (
              <div className="space-y-3">
                {labResults.map((result) => (
                  <div key={result.id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="mb-3">
                      <p className="font-semibold text-gray-900">{result.test_name}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        Result: {result.result_value} {result.unit}
                      </p>
                      {result.reference_range && (
                        <p className="text-xs text-gray-500 mt-1">
                          Reference: {result.reference_range}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        Test Date: {new Date(result.test_date).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => handleLabReview(result.id)}
                      className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
                    >
                      Mark as Reviewed
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Messages</h3>
              <MessageSquare className="w-5 h-5 text-gray-400" />
            </div>
            {messages.length === 0 ? (
              <p className="text-gray-500 text-sm">No new messages</p>
            ) : (
              <div className="space-y-3">
                {messages.map((message) => (
                  <div key={message.id} className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                    <div className="flex items-start justify-between mb-1">
                      <p className="font-semibold text-gray-900">{message.subject}</p>
                      {message.sender && (
                        <span className="text-xs text-gray-600 ml-2">{message.sender.full_name}</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{message.content}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(message.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {showSideMenu && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowSideMenu(false)}
          ></div>
          <div className="fixed top-0 left-0 h-full w-80 bg-white shadow-2xl z-50 transform transition-transform overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-semibold">Menu</h2>
                <button
                  onClick={() => setShowSideMenu(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">My Patients ({patients.length})</h3>
                  <div className="space-y-2">
                    {patients.length === 0 ? (
                      <p className="text-sm text-gray-500">No patients assigned</p>
                    ) : (
                      patients.map((patient) => (
                        <button
                          key={patient.id}
                          onClick={() => {
                            setShowSideMenu(false);
                            window.location.href = '/physician/patients';
                          }}
                          className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition text-left"
                        >
                          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                            <UserIcon className="w-5 h-5 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">{patient.full_name}</p>
                            <p className="text-xs text-gray-600 truncate">
                              {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'No DOB'}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <button
                    onClick={() => signOut()}
                    className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition text-left"
                  >
                    <LogOut className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-600">Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
