import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Sprout } from 'lucide-react';

export const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, isAuthenticated, isLoading, role } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-forest-700 text-white flex items-center justify-center animate-bounce shadow-md">
            <Sprout className="w-6 h-6 text-fresh-400" />
          </div>
          <p className="text-sm font-semibold text-forest-900">Verifying FarmConnect AI Session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login preserving destination
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    // Role-based redirection to user's assigned dashboard
    if (role === 'farmer') return <Navigate to="/farmer/dashboard" replace />;
    if (role === 'worker') return <Navigate to="/worker/dashboard" replace />;
    if (role === 'equipment_provider') return <Navigate to="/provider/dashboard" replace />;
    if (role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
