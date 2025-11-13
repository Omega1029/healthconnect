import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Profile } from '../lib/supabase';
import { MapPin, Home, Calendar, MessageSquare, Heart, User, ChevronDown, SlidersHorizontal, Edit, X, LogOut } from 'lucide-react';

export default function PhysicianMapPage() {
  const { profile, signOut } = useAuth();
  const [physicians, setPhysicians] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    loadPhysicians();
  }, []);

  const loadPhysicians = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'physician')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null);

      if (error) throw error;
      setPhysicians(data || []);
    } catch (error) {
      console.error('Error loading physicians:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3959;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const centerLat = 37.7749;
  const centerLon = -122.4194;

  const sortedPhysicians = [...physicians].sort((a, b) => {
    const distA = calculateDistance(centerLat, centerLon, a.latitude!, a.longitude!);
    const distB = calculateDistance(centerLat, centerLon, b.latitude!, b.longitude!);
    return distA - distB;
  });

  const getConsultFee = (index: number) => {
    const fees = [123, 199, 234, 299, 176, 345, 567, 89, 156, 267];
    return fees[index % fees.length];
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
      <div className="max-w-md mx-auto bg-white">
        <div className="px-5 pt-3 pb-3">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium">9:41</div>
            <div className="flex items-center space-x-1">
              <div className="w-4 h-3 border border-gray-900 rounded-sm"></div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gray-700" />
                <div>
                  <div className="font-semibold text-gray-900">San Francisco</div>
                  <div className="text-xs text-gray-500">Sep 12 - 15 • 1 room • 2 guests</div>
                </div>
              </div>
              <button className="p-2">
                <Edit className="w-4 h-4 text-gray-700" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-full text-sm">
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-full text-sm">
              <span>Sort</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            <div className="text-sm text-gray-600">{physicians.length} results</div>
          </div>
        </div>

        <div className="relative bg-gray-100" style={{ height: '280px' }}>
          <svg viewBox="0 0 400 280" className="w-full h-full">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="400" height="280" fill="#f3f4f6" />
            <rect width="400" height="280" fill="url(#grid)" />

            <path d="M 20,80 L 60,100 L 100,85 L 140,95 L 180,90 L 220,105 L 260,95 L 300,110 L 340,100 L 380,115"
                  stroke="#d1d5db" strokeWidth="2" fill="none"/>
            <path d="M 30,140 L 70,160 L 110,145 L 150,155 L 190,150 L 230,165 L 270,155 L 310,170 L 350,160 L 390,175"
                  stroke="#d1d5db" strokeWidth="2" fill="none"/>
            <path d="M 80,20 L 85,60 L 82,100 L 88,140 L 85,180 L 90,220 L 88,260"
                  stroke="#d1d5db" strokeWidth="2" fill="none"/>
            <path d="M 200,20 L 205,60 L 202,100 L 208,140 L 205,180 L 210,220 L 208,260"
                  stroke="#d1d5db" strokeWidth="2" fill="none"/>

            {physicians.map((physician, idx) => {
              const positions = [
                { x: 104, y: 180 },
                { x: 215, y: 115 },
                { x: 88, y: 140 },
                { x: 349, y: 140 },
                { x: 328, y: 190 },
                { x: 151, y: 200 },
                { x: 96, y: 240 },
                { x: 280, y: 95 },
                { x: 180, y: 160 },
                { x: 240, y: 200 }
              ];
              const pos = positions[idx % positions.length];
              const fee = getConsultFee(idx);

              return (
                <g key={physician.id}>
                  <rect
                    x={pos.x - 25}
                    y={pos.y - 15}
                    width="50"
                    height="28"
                    rx="14"
                    fill={idx === 2 ? "#000000" : "#ffffff"}
                    stroke={idx === 2 ? "#000000" : "#e5e7eb"}
                    strokeWidth="1.5"
                    className="cursor-pointer"
                  />
                  <text
                    x={pos.x}
                    y={pos.y + 2}
                    textAnchor="middle"
                    fill={idx === 2 ? "#ffffff" : "#000000"}
                    fontSize="13"
                    fontWeight="600"
                  >
                    ${fee}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="px-5 pb-4">
          <div className="space-y-4 mt-4">
            {sortedPhysicians.slice(0, 3).map((physician, idx) => {
              const distance = calculateDistance(
                centerLat,
                centerLon,
                physician.latitude!,
                physician.longitude!
              );
              const fee = getConsultFee(idx);

              return (
                <div key={physician.id} className="bg-white rounded-2xl overflow-hidden border border-gray-200">
                  <div className="relative">
                    <div className="w-full h-48 bg-gradient-to-br from-blue-100 to-gray-100"></div>
                    <div className="absolute bottom-3 left-3 flex space-x-1">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                      <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-semibold text-gray-900 mb-1">{physician.business_name}</div>
                        <div className="flex items-center text-sm text-gray-600 mb-1">
                          <span className="mr-1">⭐</span>
                          <span className="font-medium">4.8</span>
                          <span className="ml-1">(500 reviews)</span>
                          <span className="mx-2">•</span>
                          <MapPin className="w-3 h-3 mr-1 inline" />
                          <span>{distance.toFixed(1)} miles</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-lg font-semibold text-gray-900">
                          ${fee} <span className="text-sm font-normal text-gray-600">/ consultation</span>
                        </div>
                      </div>
                      <button className="px-6 py-2 bg-black text-white rounded-lg text-sm font-medium">
                        Select
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
          <div className="max-w-md mx-auto px-8 py-2">
            <div className="flex items-center justify-between">
              <a href="/dashboard" className="flex flex-col items-center py-2 text-gray-400">
                <Home className="w-6 h-6 mb-1" />
              </a>
              <a href="/map" className="flex flex-col items-center py-2 text-gray-900">
                <Calendar className="w-6 h-6 mb-1" />
              </a>
              <button className="flex flex-col items-center py-2 text-gray-400">
                <MessageSquare className="w-6 h-6 mb-1" />
              </button>
              <a href="/insurance" className="flex flex-col items-center py-2 text-gray-400">
                <Heart className="w-6 h-6 mb-1" />
              </a>
              <button onClick={() => setShowProfileModal(true)} className="flex flex-col items-center py-2 text-gray-400">
                <User className="w-6 h-6 mb-1" />
              </button>
            </div>
            <div className="w-32 h-1 bg-gray-900 rounded-full mx-auto mt-1"></div>
          </div>
        </nav>

        {showProfileModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end justify-center">
            <div className="bg-white w-full max-w-md rounded-t-3xl p-6 animate-slide-up">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Profile</h2>
                <button onClick={() => setShowProfileModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4 pb-4 border-b border-gray-200">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-8 h-8 text-gray-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-lg">{profile?.full_name}</div>
                    <div className="text-sm text-gray-600 capitalize">{profile?.role}</div>
                  </div>
                </div>

                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 rounded-xl transition"
                >
                  <div className="flex items-center space-x-3">
                    <LogOut className="w-5 h-5 text-red-600" />
                    <span className="font-medium text-red-600">Log Out</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
