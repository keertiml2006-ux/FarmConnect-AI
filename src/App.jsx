import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import { useAccessibility } from './context/AccessibilityContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import VoiceAssistant from './components/common/VoiceAssistant';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LanguageSelectionPage from './pages/auth/LanguageSelectionPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';

import FarmerDashboard from './pages/dashboard/FarmerDashboard';
import WorkerDashboard from './pages/dashboard/WorkerDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';

import FarmerProfilePage from './pages/profile/FarmerProfilePage';
import WorkerProfilePage from './pages/profile/WorkerProfilePage';

import JobDiscoveryPage from './pages/jobs/JobDiscoveryPage';
import JobDetailsPage from './pages/jobs/JobDetailsPage';
import MyApplicationsPage from './pages/applications/MyApplicationsPage';
import FarmerApplicationsPage from './pages/applications/FarmerApplicationsPage';
import BookingManagementPage from './pages/bookings/BookingManagementPage';
import FarmerAttendancePage from './pages/attendance/FarmerAttendancePage';
import WorkerAttendancePage from './pages/attendance/WorkerAttendancePage';
import FarmerPaymentsPage from './pages/payments/FarmerPaymentsPage';
import WorkerEarningsPage from './pages/payments/WorkerEarningsPage';
import EquipmentProviderDashboard from './pages/dashboard/EquipmentProviderDashboard';
import EquipmentMarketplacePage from './pages/equipment/EquipmentMarketplacePage';

/**
 * RootRoute enforces Step 1 & Step 3:
 * - When a new unauthenticated user opens the app, the Registration page is presented first.
 * - When an authenticated user opens the app, they are routed to their role-specific dashboard.
 */
function RootRoute() {
  const { isAuthenticated, role, isLoading } = useAuth();
  const { hasSelectedLanguage } = useAccessibility();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-forest-700 text-white flex items-center justify-center animate-bounce shadow-md">
            <Sprout className="w-6 h-6 text-fresh-400" />
          </div>
          <p className="text-sm font-bold text-forest-900">Loading FarmConnect AI...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    if (role === 'farmer') return <Navigate to="/farmer/dashboard" replace />;
    if (role === 'worker') return <Navigate to="/worker/dashboard" replace />;
    if (role === 'equipment_provider') return <Navigate to="/provider/dashboard" replace />;
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  }

  return <Navigate to={hasSelectedLanguage ? '/register' : '/language'} replace />;
}

function LanguageGate({ children }) {
  const { hasSelectedLanguage } = useAccessibility();
  return hasSelectedLanguage ? children : <Navigate to="/language" replace />;
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AccessibilityProvider>
          <Router>
            <Routes>
            {/* Step 1: Root route presents Registration first for new visitors; redirects to Dashboard if logged in */}
            <Route path="/" element={<RootRoute />} />

            {/* Public Landing & Marketing Page (Preserved from Phase 1) */}
            <Route path="/landing" element={<LandingPage />} />
            <Route path="/about" element={<LandingPage />} />

            {/* Authentication Pages */}
            <Route path="/language" element={<LanguageSelectionPage />} />
            <Route path="/register" element={<LanguageGate><RegisterPage /></LanguageGate>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Farmer Protected Routes */}
            <Route
              path="/farmer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/profile"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/applications"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/attendance"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerAttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/payments"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'admin']}>
                  <FarmerPaymentsPage />
                </ProtectedRoute>
              }
            />

            {/* Worker Protected Routes */}
            <Route
              path="/worker/dashboard"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <WorkerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/profile"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <WorkerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/applications"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <MyApplicationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/attendance"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <WorkerAttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/worker/earnings"
              element={
                <ProtectedRoute allowedRoles={['worker', 'admin']}>
                  <WorkerEarningsPage />
                </ProtectedRoute>
              }
            />

            {/* Shared Job Discovery & Details Routes */}
            <Route path="/jobs/discover" element={<JobDiscoveryPage />} />
            <Route path="/jobs" element={<JobDiscoveryPage />} />
            <Route path="/worker/jobs" element={<JobDiscoveryPage />} />
            <Route path="/jobs/:id" element={<JobDetailsPage />} />

            <Route
              path="/provider/dashboard"
              element={
                <ProtectedRoute allowedRoles={['equipment_provider']}>
                  <EquipmentProviderDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/equipment"
              element={
                <ProtectedRoute allowedRoles={['farmer']}>
                  <EquipmentMarketplacePage />
                </ProtectedRoute>
              }
            />

            {/* Workforce Bookings */}
            <Route
              path="/bookings"
              element={
                <ProtectedRoute allowedRoles={['farmer', 'worker', 'admin']}>
                  <BookingManagementPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Robust 404 Fallback for Invalid Routes */}
            <Route path="*" element={<NotFoundPage />} />
            </Routes>
            <VoiceAssistant />
          </Router>
        </AccessibilityProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
