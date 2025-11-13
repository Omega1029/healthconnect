import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import PatientDashboard from './pages/PatientDashboard';
import PhysicianDashboard from './pages/PhysicianDashboard';
import SymptomsPage from './pages/SymptomsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import LabResultsPage from './pages/LabResultsPage';
import PhysicianLabResultsPage from './pages/PhysicianLabResultsPage';
import PhysicianPatientView from './pages/PhysicianPatientView';
import MessagesPage from './pages/MessagesPage';
import PhysicianMapPage from './pages/PhysicianMapPage';
import InsurancePage from './pages/InsurancePage';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user || !profile) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" replace />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            {profile?.role === 'patient' ? <PatientDashboard /> :
             profile?.role === 'physician' ? <PhysicianDashboard /> :
             <div className="min-h-screen bg-gray-50 flex items-center justify-center">
               <div className="text-gray-600">Role not supported</div>
             </div>}
          </ProtectedRoute>
        }
      />

      <Route
        path="/symptoms"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <SymptomsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/prescriptions"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PrescriptionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/lab-results"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <LabResultsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/physician/lab-results"
        element={
          <ProtectedRoute allowedRoles={['physician']}>
            <PhysicianLabResultsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/physician/patients"
        element={
          <ProtectedRoute allowedRoles={['physician']}>
            <PhysicianPatientView />
          </ProtectedRoute>
        }
      />

      <Route
        path="/messages"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <MessagesPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/map"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <PhysicianMapPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/insurance"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <InsurancePage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
