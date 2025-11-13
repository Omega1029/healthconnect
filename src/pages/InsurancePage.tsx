import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, InsurancePaymentInfo } from '../lib/supabase';
import { Home, Calendar, MessageSquare, Heart, User, CreditCard, Plus, Edit2, Trash2, ArrowLeft } from 'lucide-react';

export default function InsurancePage() {
  const { profile } = useAuth();
  const [insuranceInfo, setInsuranceInfo] = useState<InsurancePaymentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadInsuranceInfo();
  }, []);

  const loadInsuranceInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('insurance_payment_info')
        .select('*')
        .eq('user_id', profile?.id)
        .order('is_primary', { ascending: false });

      if (error) throw error;
      setInsuranceInfo(data || []);
    } catch (error) {
      console.error('Error loading insurance info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        <header className="sticky top-0 bg-white border-b border-gray-200 z-10">
          <div className="px-5 py-4">
            <div className="flex items-center space-x-3 mb-2">
              <a href="/dashboard" className="p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft className="w-5 h-5" />
              </a>
              <h1 className="text-xl font-semibold">Insurance & Payment</h1>
            </div>
          </div>
        </header>

        <main className="px-5 py-6">
          {insuranceInfo.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Insurance Added</h3>
              <p className="text-sm text-gray-600 mb-6">Add your insurance information to streamline your visits</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-3 bg-black text-white rounded-xl font-medium"
              >
                Add Insurance
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <button
                onClick={() => setShowAddForm(true)}
                className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 hover:border-gray-400 hover:text-gray-900 transition"
              >
                <Plus className="w-5 h-5" />
                <span className="font-medium">Add New Insurance</span>
              </button>

              {insuranceInfo.map((insurance) => (
                <div key={insurance.id} className="bg-white border border-gray-200 rounded-2xl p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-gray-900">{insurance.insurance_provider || 'Insurance Provider'}</h3>
                        {insurance.is_primary && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                            Primary
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">Policy #{insurance.policy_number || 'N/A'}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg">
                        <Edit2 className="w-4 h-4 text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-red-50 rounded-lg">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Group Number</div>
                        <div className="text-sm font-medium text-gray-900">{insurance.group_number || 'N/A'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Member ID</div>
                        <div className="text-sm font-medium text-gray-900">{insurance.policy_number || 'N/A'}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Copay</div>
                        <div className="text-sm font-medium text-gray-900">
                          {insurance.copay_amount ? `$${insurance.copay_amount}` : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Deductible</div>
                        <div className="text-sm font-medium text-gray-900">
                          {insurance.deductible_amount ? `$${insurance.deductible_amount}` : 'N/A'}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 mb-1">Policy Holder</div>
                      <div className="text-sm font-medium text-gray-900">
                        {insurance.policy_holder_name || 'N/A'}
                        {insurance.relationship_to_holder && insurance.relationship_to_holder !== 'Self' && (
                          <span className="text-gray-600"> ({insurance.relationship_to_holder})</span>
                        )}
                      </div>
                    </div>

                    {(insurance.coverage_start_date || insurance.coverage_end_date) && (
                      <div>
                        <div className="text-xs text-gray-500 mb-1">Coverage Period</div>
                        <div className="text-sm font-medium text-gray-900">
                          {insurance.coverage_start_date && new Date(insurance.coverage_start_date).toLocaleDateString()} - {insurance.coverage_end_date ? new Date(insurance.coverage_end_date).toLocaleDateString() : 'Ongoing'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="max-w-md mx-auto px-8 py-2">
            <div className="flex items-center justify-between">
              <a href="/dashboard" className="flex flex-col items-center py-2 text-gray-400">
                <Home className="w-6 h-6 mb-1" />
              </a>
              <a href="/map" className="flex flex-col items-center py-2 text-gray-400">
                <Calendar className="w-6 h-6 mb-1" />
              </a>
              <button className="flex flex-col items-center py-2 text-gray-400">
                <MessageSquare className="w-6 h-6 mb-1" />
              </button>
              <a href="/insurance" className="flex flex-col items-center py-2 text-gray-900">
                <Heart className="w-6 h-6 mb-1" />
              </a>
              <button className="flex flex-col items-center py-2 text-gray-400">
                <User className="w-6 h-6 mb-1" />
              </button>
            </div>
            <div className="w-32 h-1 bg-gray-900 rounded-full mx-auto mt-1"></div>
          </div>
        </nav>
      </div>
    </div>
  );
}
