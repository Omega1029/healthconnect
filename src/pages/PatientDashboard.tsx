import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Prescription, LabResult, Message } from '../lib/supabase';
import {
  Home,
  Search,
  RotateCcw,
  Folder,
  Menu,
  Bell,
  User,
  X,
  LogOut
} from 'lucide-react';

export default function PatientDashboard() {
  const { profile, signOut } = useAuth();
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [labResults, setLabResults] = useState<LabResult[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('Mon');
  const [showSideMenu, setShowSideMenu] = useState(false);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const currentDate = new Date();
  const currentDay = currentDate.getDate();
  const currentMonth = currentDate.toLocaleString('default', { month: 'short' });

  const getDayData = (day: string) => {
    const dayIndex = days.indexOf(day);
    const schedules: { [key: string]: { medication: string; time: string; dosage: string }[] } = {
      'Mon': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ],
      'Tue': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Atorvastatin', time: '09:00 PM', dosage: '20mg' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ],
      'Wed': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ],
      'Thu': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Atorvastatin', time: '09:00 PM', dosage: '20mg' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ],
      'Fri': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ],
      'Sat': [
        { medication: 'Lisinopril', time: '08:00 AM', dosage: '10mg' },
        { medication: 'Metformin', time: '08:00 AM', dosage: '500mg' },
        { medication: 'Vitamin D', time: '10:00 AM', dosage: '1000IU' },
        { medication: 'Metformin', time: '06:00 PM', dosage: '500mg' }
      ]
    };
    return schedules[day] || [];
  };

  const selectedDaySchedule = getDayData(selectedDay);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      if (!profile?.id) return;

      const [prescriptionsRes, labResultsRes, messagesRes] = await Promise.all([
        supabase.from('prescriptions').select('*').eq('patient_id', profile.id).eq('status', 'active').order('created_at', { ascending: false }).limit(5),
        supabase.from('lab_results').select('*').eq('patient_id', profile.id).order('test_date', { ascending: false }).limit(7),
        supabase.from('messages').select('*').eq('recipient_id', profile.id).eq('is_read', false).order('created_at', { ascending: false }).limit(5)
      ]);

      setPrescriptions(prescriptionsRes.data || []);
      setLabResults(labResultsRes.data || []);
      setMessages(messagesRes.data || []);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartPoints = () => {
    if (labResults.length === 0) return '';

    const maxValue = Math.max(...labResults.map(r => parseFloat(r.result_value) || 0));
    const minValue = Math.min(...labResults.map(r => parseFloat(r.result_value) || 0));
    const range = maxValue - minValue || 1;

    const chartHeight = 150;
    const chartWidth = 320;
    const stepX = chartWidth / (labResults.length - 1 || 1);

    return labResults.reverse().map((result, index) => {
      const value = parseFloat(result.result_value) || 0;
      const normalizedValue = ((value - minValue) / range);
      const y = chartHeight - (normalizedValue * chartHeight * 0.8) - 20;
      const x = index * stepX;
      return `${x},${y}`;
    }).join(' ');
  };

  const getChartDates = () => {
    if (labResults.length === 0) return [];
    return labResults.reverse().map(result => {
      const date = new Date(result.test_date);
      return `${date.toLocaleString('default', { month: 'short' })} ${date.getDate()}`;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  const activePrescription = prescriptions[0];
  const chartPoints = getChartPoints();
  const chartDates = getChartDates();

  return (
    <div className="min-h-screen bg-white pb-20">
      <div className="max-w-md mx-auto">
        <header className="px-5 pt-4 pb-3">
          <div className="flex items-center justify-between mb-6">
            <div className="text-2xl font-medium">
              {currentDay < 10 ? `0${currentDay}` : currentDay}:{currentDate.getMinutes() < 10 ? `0${currentDate.getMinutes()}` : currentDate.getMinutes()}
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-gray-800"></div>
              <div className="w-2 h-2 bg-gray-800"></div>
              <div className="w-2 h-2 bg-gray-800"></div>
              <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-6">
            <button onClick={() => setShowSideMenu(true)} className="p-2">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold">HealthConnect</h1>
            <button
              onClick={() => window.location.href = '/profile'}
              className="w-10 h-10 bg-gray-300 rounded-full overflow-hidden"
            >
              <User className="w-full h-full p-2" />
            </button>
          </div>

          <div className="flex space-x-2 overflow-x-auto pb-2">
            {days.map((day) => (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                  selectedDay === day
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </header>

        <main className="px-5 space-y-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="mb-4">
              <div className="text-sm font-semibold mb-1">Medication Schedule</div>
              <div className="text-xs text-gray-600">{selectedDay}, {currentMonth} {currentDay + days.indexOf(selectedDay)}</div>
            </div>

            <div className="space-y-3">
              {selectedDaySchedule.length === 0 ? (
                <div className="text-sm text-gray-500 text-center py-4">No medications scheduled</div>
              ) : (
                selectedDaySchedule.map((med, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{med.medication}</div>
                        <div className="text-xs text-gray-600">{med.dosage}</div>
                      </div>
                    </div>
                    <div className="text-sm font-medium text-gray-700">{med.time}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="mb-3">
              <div className="text-sm font-semibold mb-1">Lab Results</div>
              <div className="text-xs text-gray-600">
                {labResults.length > 0
                  ? `${labResults[0].test_name} Monitoring`
                  : 'No recent lab results'}
              </div>
            </div>

            {labResults.length > 0 && (
              <div className="relative">
                <svg
                  viewBox="0 0 320 150"
                  className="w-full h-auto"
                  preserveAspectRatio="none"
                >
                  <polyline
                    points={chartPoints}
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {chartPoints.split(' ').map((point, index) => {
                    const [x, y] = point.split(',').map(Number);
                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="4"
                        fill="#4F46E5"
                      />
                    );
                  })}
                </svg>
                <div className="flex justify-between mt-2 px-1">
                  {chartDates.map((date, index) => (
                    <span key={index} className="text-xs text-gray-500">
                      {date}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="text-sm font-semibold mb-4">Secure Messaging</div>
            <div className="space-y-3">
              {messages.length === 0 ? (
                <div className="text-sm text-gray-500">No new messages</div>
              ) : (
                messages.slice(0, 2).map((message) => (
                  <a
                    key={message.id}
                    href="/messages"
                    className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg transition"
                  >
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">
                        {message.subject}
                      </div>
                      <div className="text-xs text-gray-600">
                        {message.content.substring(0, 40)}...
                      </div>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="max-w-md mx-auto px-5 py-3">
            <div className="flex items-center justify-between">
              <button className="p-3 text-gray-900">
                <Home className="w-6 h-6" />
              </button>
              <a href="/map" className="p-3 text-gray-400">
                <Search className="w-6 h-6" />
              </a>
              <button className="p-3 text-gray-400">
                <RotateCcw className="w-6 h-6" />
              </button>
              <a href="/insurance" className="p-3 text-gray-400">
                <Folder className="w-6 h-6" />
              </a>
            </div>
          </div>
        </nav>

        {showSideMenu && (
          <>
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setShowSideMenu(false)}
            ></div>
            <div className="fixed top-0 left-0 h-full w-64 bg-white shadow-2xl z-50 transform transition-transform">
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

                <div className="space-y-2">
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
          </>
        )}
      </div>
    </div>
  );
}
