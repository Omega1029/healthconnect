import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [patientEmail, setPatientEmail] = useState('');
  const [physicianEmail, setPhysicianEmail] = useState('');
  const [password] = useState('demo123456');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handlePatientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(patientEmail, password);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handlePhysicianSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(physicianEmail, password);
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md px-8 py-12">
        <div className="flex items-center justify-center mb-2">
          <div className="text-sm text-gray-600">9:41</div>
          <div className="flex-1"></div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-3 border border-gray-600 rounded-sm"></div>
            <div className="w-3 h-3 border border-gray-600 rounded-full"></div>
            <div className="w-5 h-3 bg-gray-900 rounded-sm"></div>
          </div>
        </div>

        <div className="mt-16">
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
            HealthConnect
          </h1>

          <h2 className="text-lg font-semibold text-center text-gray-900 mb-12">
            Secure Sign In
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handlePatientSubmit} className="mb-8">
            <div className="mb-6">
              <div className="text-center mb-2">
                <h3 className="text-base font-semibold text-gray-900">Patient</h3>
                <p className="text-sm text-gray-600">Enter your email to sign into this app</p>
              </div>
            </div>

            <input
              type="email"
              value={patientEmail}
              onChange={(e) => setPatientEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent transition mb-4 text-sm"
              placeholder="email@domain.com"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Continue'}
            </button>
          </form>

          <div className="text-center mb-8">
            <span className="text-sm text-gray-500">or</span>
          </div>

          <form onSubmit={handlePhysicianSubmit}>
            <div className="mb-6">
              <div className="text-center mb-2">
                <h3 className="text-base font-semibold text-gray-900">Physician</h3>
                <p className="text-sm text-gray-600">Enter your email to sign into this app</p>
              </div>
            </div>

            <input
              type="email"
              value={physicianEmail}
              onChange={(e) => setPhysicianEmail(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-transparent transition mb-4 text-sm"
              placeholder="email@domain.com"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3.5 rounded-xl font-medium hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Continue'}
            </button>
          </form>

          <p className="text-xs text-center text-gray-500 mt-8">
            By clicking continue, you agree to our <span className="font-semibold">Terms of Service</span> and <span className="font-semibold">Privacy Policy</span>
          </p>
        </div>

        <div className="mt-16 flex justify-center">
          <div className="w-32 h-1 bg-gray-900 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
