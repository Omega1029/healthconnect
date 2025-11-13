import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Prescription } from '../lib/supabase';
import { Activity, Pill, LogOut, ArrowLeft } from 'lucide-react';

export default function PrescriptionsPage() {
  const { profile, signOut } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const loadPrescriptions = async () => {
    try {
      if (!profile?.id) return;

      const { data, error } = await supabase
        .from('prescriptions')
        .select('*')
        .eq('patient_id', profile.id)
        .order('prescribed_date', { ascending: false });

      if (error) throw error;
      setPrescriptions(data || []);
    } catch (error) {
      console.error('Error loading prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefillRequest = async (prescriptionId: string) => {
    try {
      const { error } = await supabase
        .from('prescriptions')
        .update({ status: 'refill_requested' })
        .eq('id', prescriptionId);

      if (error) throw error;
      loadPrescriptions();
    } catch (error) {
      console.error('Error requesting refill:', error);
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
            <Activity className="w-8 h-8 text-blue-600 mr-2" />
            <h1 className="text-2xl font-bold text-gray-900">HealthConnect</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{profile?.full_name}</span>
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
          <button
            onClick={() => window.history.back()}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </button>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">My Prescriptions</h2>
          <p className="text-gray-600">View and manage your medications</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {prescriptions.length === 0 ? (
            <div className="col-span-full bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <Pill className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No prescriptions found</p>
            </div>
          ) : (
            prescriptions.map((prescription) => (
              <div key={prescription.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-1">
                      {prescription.medication_name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {prescription.dosage}
                    </p>
                  </div>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    prescription.status === 'active' ? 'bg-green-100 text-green-700' :
                    prescription.status === 'refill_requested' ? 'bg-yellow-100 text-yellow-700' :
                    prescription.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                    prescription.status === 'denied' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {prescription.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-24">Frequency:</span>
                    <span className="text-gray-900 font-medium">{prescription.frequency}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-24">Refills:</span>
                    <span className="text-gray-900 font-medium">{prescription.refill_count}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <span className="text-gray-500 w-24">Prescribed:</span>
                    <span className="text-gray-900 font-medium">
                      {new Date(prescription.prescribed_date).toLocaleDateString()}
                    </span>
                  </div>
                  {prescription.expiry_date && (
                    <div className="flex items-center text-sm">
                      <span className="text-gray-500 w-24">Expires:</span>
                      <span className="text-gray-900 font-medium">
                        {new Date(prescription.expiry_date).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {prescription.notes && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Notes:</p>
                    <p className="text-sm text-gray-700">{prescription.notes}</p>
                  </div>
                )}

                {prescription.status === 'active' && (
                  <button
                    onClick={() => handleRefillRequest(prescription.id)}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    Request Refill
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
