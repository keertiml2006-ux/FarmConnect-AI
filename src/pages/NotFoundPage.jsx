import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, MapPinOff, ArrowLeft, Home, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotFoundPage = () => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const getDashboardPath = () => {
    if (role === 'farmer') return '/farmer/dashboard';
    if (role === 'worker') return '/worker/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/register';
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-center items-center p-4 font-sans relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-forest-100/50 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-fresh-100/40 blur-3xl pointer-events-none" />

      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-forest-100 shadow-card text-center space-y-6 relative z-10">
        <div className="w-16 h-16 rounded-2xl bg-forest-50 text-forest-700 mx-auto flex items-center justify-center border border-forest-200">
          <MapPinOff className="w-8 h-8 text-forest-700" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-fresh-700 bg-fresh-50 border border-fresh-200 px-3 py-1 rounded-full">
            404 • Destination Not Found
          </span>
          <h1 className="text-2xl font-black text-forest-900">
            Route Unavailable
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            The agricultural workspace or link you tried to access does not exist or has been relocated.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {isAuthenticated ? (
            <Link
              to={getDashboardPath()}
              className="w-full sm:w-auto px-5 py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Back to My Dashboard</span>
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="w-full sm:w-auto px-5 py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <Sprout className="w-4 h-4 text-fresh-400" />
                <span>Go to Registration</span>
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-5 py-2.5 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-xs font-bold border border-forest-200 transition-colors flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-forest-700" />
                <span>Sign In</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
