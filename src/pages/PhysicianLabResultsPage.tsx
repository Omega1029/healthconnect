import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, LabResult } from '../lib/supabase';
import { Activity, FileText, LogOut, ArrowLeft, TrendingUp, ChevronDown, ChevronUp, Users } from 'lucide-react';

interface GroupedLabResults {
  [patientId: string]: {
    patientName: string;
    tests: {
      [testName: string]: LabResult[];
    };
  };
}

interface Patient {
  id: string;
  full_name: string;
}

export default function PhysicianLabResultsPage() {
  const { profile, signOut } = useAuth();
  const [groupedResults, setGroupedResults] = useState<GroupedLabResults>({});
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [expandedTests, setExpandedTests] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      if (!profile?.id) return;

      const { data: patientPhysicians } = await supabase
        .from('patient_physicians')
        .select('patient_id, user_profiles!patient_physicians_patient_id_fkey(id, full_name)')
        .eq('physician_id', profile.id);

      if (!patientPhysicians) return;

      const patientIds = patientPhysicians.map(pp => pp.patient_id);
      const patientList = patientPhysicians.map(pp => ({
        id: pp.patient_id,
        full_name: (pp.user_profiles as any).full_name,
      }));

      setPatients(patientList);

      const { data: labResults } = await supabase
        .from('lab_results')
        .select('*, user_profiles!lab_results_patient_id_fkey(full_name)')
        .in('patient_id', patientIds)
        .order('test_date', { ascending: false });

      if (!labResults) return;

      const grouped: GroupedLabResults = {};

      labResults.forEach((result) => {
        if (!grouped[result.patient_id]) {
          grouped[result.patient_id] = {
            patientName: (result.user_profiles as any).full_name,
            tests: {},
          };
        }

        if (!grouped[result.patient_id].tests[result.test_name]) {
          grouped[result.patient_id].tests[result.test_name] = [];
        }

        grouped[result.patient_id].tests[result.test_name].push(result);
      });

      Object.keys(grouped).forEach((patientId) => {
        Object.keys(grouped[patientId].tests).forEach((testName) => {
          grouped[patientId].tests[testName].sort(
            (a, b) => new Date(a.test_date).getTime() - new Date(b.test_date).getTime()
          );
        });
      });

      setGroupedResults(grouped);
    } catch (error) {
      console.error('Error loading lab results:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartPath = (results: LabResult[]) => {
    if (results.length < 2) return '';

    const values = results.map(r => parseFloat(r.result_value));
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = maxValue - minValue || 1;

    const width = 800;
    const height = 200;
    const padding = 20;

    const points = results.map((result, index) => {
      const x = padding + (index / (results.length - 1)) * (width - 2 * padding);
      const value = parseFloat(result.result_value);
      const y = height - padding - ((value - minValue) / range) * (height - 2 * padding);
      return `${x},${y}`;
    });

    return points.join(' ');
  };

  const getTrendDirection = (results: LabResult[]) => {
    if (results.length < 2) return 'stable';
    const firstValue = parseFloat(results[0].result_value);
    const lastValue = parseFloat(results[results.length - 1].result_value);
    const change = ((lastValue - firstValue) / firstValue) * 100;

    if (Math.abs(change) < 2) return 'stable';
    return change > 0 ? 'up' : 'down';
  };

  const toggleTest = (key: string) => {
    setExpandedTests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const filteredResults = selectedPatient === 'all'
    ? groupedResults
    : { [selectedPatient]: groupedResults[selectedPatient] };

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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Patient Lab Results</h2>
          <p className="text-gray-600">View and monitor lab results for your patients</p>
        </div>

        <div className="mb-6">
          <label htmlFor="patient-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Patient
          </label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              id="patient-filter"
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              className="pl-10 pr-4 py-3 w-full sm:w-auto border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Patients ({patients.length})</option>
              {patients.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {Object.keys(filteredResults).length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No lab results available</p>
            <p className="text-sm text-gray-400 mt-1">Lab results will appear here once available</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(filteredResults).map(([patientId, patientData]) => (
              <div key={patientId} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-6 pb-4 border-b border-gray-200">
                  <Users className="w-6 h-6 text-blue-600 mr-3" />
                  <h3 className="text-2xl font-bold text-gray-900">{patientData.patientName}</h3>
                  <span className="ml-4 px-3 py-1 text-sm font-semibold bg-blue-100 text-blue-700 rounded-full">
                    {Object.keys(patientData.tests).length} Tests
                  </span>
                </div>

                <div className="space-y-4">
                  {Object.entries(patientData.tests).map(([testName, results]) => {
                    const latestResult = results[results.length - 1];
                    const trend = getTrendDirection(results);
                    const key = `${patientId}-${testName}`;
                    const isExpanded = expandedTests.has(key);

                    return (
                      <div key={testName} className="bg-gray-50 rounded-xl border border-gray-200 overflow-hidden">
                        <button
                          onClick={() => toggleTest(key)}
                          className="w-full p-4 sm:p-6 hover:bg-gray-100 transition text-left"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center flex-wrap gap-2 mb-3">
                                <h4 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{testName}</h4>
                                {latestResult.test_code && (
                                  <span className="px-2 py-1 text-xs font-medium bg-gray-200 text-gray-700 rounded whitespace-nowrap">
                                    {latestResult.test_code}
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                                <div className="min-w-0">
                                  <p className="text-xs text-gray-500">Latest</p>
                                  <p className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                                    {latestResult.result_value} <span className="text-xs sm:text-sm text-gray-600">{latestResult.unit}</span>
                                  </p>
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs text-gray-500">Reference</p>
                                  <p className="text-xs sm:text-sm font-semibold text-gray-700 truncate">{latestResult.reference_range}</p>
                                </div>
                                <div className="min-w-0">
                                  <p className="text-xs text-gray-500">Trend</p>
                                  <div className="flex items-center">
                                    <TrendingUp className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0 ${
                                      trend === 'up' ? 'text-red-500 transform' :
                                      trend === 'down' ? 'text-green-500 transform rotate-180' :
                                      'text-gray-400 transform rotate-90'
                                    }`} />
                                    <span className={`text-xs sm:text-sm font-semibold truncate ${
                                      trend === 'up' ? 'text-red-700' :
                                      trend === 'down' ? 'text-green-700' :
                                      'text-gray-700'
                                    }`}>
                                      {trend === 'stable' ? 'Stable' : trend === 'up' ? 'Up' : 'Down'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end space-x-3 flex-shrink-0">
                              <span className={`px-2 sm:px-3 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${
                                latestResult.status === 'completed' ? 'bg-green-100 text-green-700' :
                                latestResult.status === 'reviewed' ? 'bg-blue-100 text-blue-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {latestResult.status.charAt(0).toUpperCase() + latestResult.status.slice(1)}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                              ) : (
                                <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                              )}
                            </div>
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-4 sm:px-6 pb-4 sm:pb-6 border-t border-gray-200 pt-4 sm:pt-6 bg-white">
                            {results.length > 1 && (
                              <div className="mb-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-3 sm:p-4 overflow-hidden">
                                <h5 className="text-sm font-semibold text-gray-700 mb-3">7-Day Trend</h5>
                                <div className="overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4">
                                  <svg
                                    viewBox="0 0 800 200"
                                    className="w-full min-w-[600px] h-48"
                                    style={{ maxHeight: '200px' }}
                                  >
                                    <polyline
                                      points={getChartPath(results)}
                                      fill="none"
                                      stroke="#3b82f6"
                                      strokeWidth="3"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />

                                    {results.map((result, index) => {
                                      const values = results.map(r => parseFloat(r.result_value));
                                      const minValue = Math.min(...values);
                                      const maxValue = Math.max(...values);
                                      const range = maxValue - minValue || 1;
                                      const width = 800;
                                      const height = 200;
                                      const padding = 20;
                                      const x = padding + (index / (results.length - 1)) * (width - 2 * padding);
                                      const value = parseFloat(result.result_value);
                                      const y = height - padding - ((value - minValue) / range) * (height - 2 * padding);

                                      return (
                                        <g key={result.id}>
                                          <circle cx={x} cy={y} r="5" fill="#3b82f6" />
                                          <text
                                            x={x}
                                            y={y - 15}
                                            textAnchor="middle"
                                            fontSize="12"
                                            fill="#1f2937"
                                            fontWeight="600"
                                          >
                                            {result.result_value}
                                          </text>
                                        </g>
                                      );
                                    })}
                                  </svg>
                                  <div className="flex justify-between mt-2 px-5">
                                    {results.map((result) => (
                                      <div key={result.id} className="text-center">
                                        <p className="text-xs text-gray-600">
                                          {new Date(result.test_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="border-t border-gray-200 pt-4">
                              <h5 className="text-sm font-semibold text-gray-700 mb-3">Test History</h5>
                              <div className="space-y-2">
                                {results.slice().reverse().map((result) => (
                                  <div key={result.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-gray-50 rounded-lg">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 min-w-0">
                                      <p className="text-xs sm:text-sm font-medium text-gray-900 whitespace-nowrap">
                                        {new Date(result.test_date).toLocaleDateString('en-US', {
                                          year: 'numeric',
                                          month: 'long',
                                          day: 'numeric'
                                        })}
                                      </p>
                                      <p className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                                        {result.result_value} {result.unit}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                                      {result.notes && (
                                        <span className="text-xs text-gray-500 max-w-[150px] sm:max-w-xs truncate">{result.notes}</span>
                                      )}
                                      <span className={`px-2 py-1 text-xs font-semibold rounded whitespace-nowrap ${
                                        result.status === 'completed' ? 'bg-green-100 text-green-700' :
                                        result.status === 'reviewed' ? 'bg-blue-100 text-blue-700' :
                                        'bg-yellow-100 text-yellow-700'
                                      }`}>
                                        {result.status}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
