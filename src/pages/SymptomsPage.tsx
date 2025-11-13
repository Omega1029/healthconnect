import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Symptom } from '../lib/supabase';
import { Activity, TrendingUp, LogOut, ArrowLeft, Plus } from 'lucide-react';

export default function SymptomsPage() {
  const { profile, signOut } = useAuth();
  const [symptoms, setSymptoms] = useState<Symptom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSymptom, setNewSymptom] = useState({
    symptom_type: '',
    severity: 5,
    description: '',
  });

  useEffect(() => {
    loadSymptoms();
  }, []);

  const loadSymptoms = async () => {
    try {
      if (!profile?.id) return;

      const { data, error } = await supabase
        .from('symptoms')
        .select('*')
        .eq('patient_id', profile.id)
        .order('recorded_at', { ascending: false });

      if (error) throw error;
      setSymptoms(data || []);
    } catch (error) {
      console.error('Error loading symptoms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSymptom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!profile?.id) return;

      const { error } = await supabase.from('symptoms').insert({
        patient_id: profile.id,
        symptom_type: newSymptom.symptom_type,
        severity: newSymptom.severity,
        description: newSymptom.description,
        recorded_at: new Date().toISOString(),
      });

      if (error) throw error;

      setNewSymptom({ symptom_type: '', severity: 5, description: '' });
      setShowAddForm(false);
      loadSymptoms();
    } catch (error) {
      console.error('Error adding symptom:', error);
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
        <div className="mb-8 flex items-center justify-between">
          <div>
            <button
              onClick={() => window.history.back()}
              className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Dashboard
            </button>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">My Symptoms</h2>
            <p className="text-gray-600">Track and monitor your health symptoms</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-5 h-5 mr-2" />
            Log Symptom
          </button>
        </div>

        {showAddForm && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Log New Symptom</h3>
            <form onSubmit={handleAddSymptom} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Symptom Type
                </label>
                <input
                  type="text"
                  value={newSymptom.symptom_type}
                  onChange={(e) => setNewSymptom({ ...newSymptom, symptom_type: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Headache, Fever, Cough"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Severity (1-10): {newSymptom.severity}
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={newSymptom.severity}
                  onChange={(e) => setNewSymptom({ ...newSymptom, severity: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={newSymptom.description}
                  onChange={(e) => setNewSymptom({ ...newSymptom, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe your symptoms..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Save Symptom
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-6">
            <TrendingUp className="w-6 h-6 text-blue-600 mr-2" />
            <h3 className="text-xl font-semibold text-gray-900">Symptom History</h3>
          </div>

          {symptoms.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No symptoms logged yet</p>
              <p className="text-sm text-gray-400 mt-1">Click "Log Symptom" to add your first entry</p>
            </div>
          ) : (
            <div className="space-y-3">
              {symptoms.map((symptom) => (
                <div key={symptom.id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">{symptom.symptom_type}</h4>
                        <span className={`ml-3 px-3 py-1 text-xs font-semibold rounded-full ${
                          symptom.severity >= 7 ? 'bg-red-100 text-red-700' :
                          symptom.severity >= 4 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          Severity: {symptom.severity}/10
                        </span>
                      </div>
                      {symptom.description && (
                        <p className="text-gray-600 mb-2">{symptom.description}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        Recorded: {new Date(symptom.recorded_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
