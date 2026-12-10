import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, ArrowLeft, DollarSign, Calendar, Users } from 'lucide-react';
import FarmerPaymentManager from '../../components/payments/FarmerPaymentManager';

export const FarmerPaymentsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-cream-50 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/farmer/dashboard')}
              className="p-2 text-stone-500 hover:text-forest-700 hover:bg-forest-50 rounded-xl transition-colors"
              title="Return to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <Link to="/farmer/dashboard" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-forest-700 flex items-center justify-center text-fresh-400">
                <Sprout className="w-5 h-5" />
              </div>
              <div>
                <span className="text-base font-black text-forest-900 tracking-tight block leading-tight">
                  FarmConnect <span className="text-fresh-600">AI</span>
                </span>
                <span className="text-[10px] text-stone-600 font-bold uppercase tracking-wider block">
                  Farmer Wage & Settlement Hub
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/farmer/attendance"
              className="px-3 py-1.5 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 rounded-xl border border-forest-200 transition-colors flex items-center gap-1"
            >
              <Users className="w-3.5 h-3.5 text-forest-700" />
              <span>Attendance</span>
            </Link>
            <Link
              to="/bookings"
              className="px-3 py-1.5 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 rounded-xl border border-forest-200 transition-colors flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5 text-forest-700" />
              <span>Bookings</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FarmerPaymentManager onBack={() => navigate('/farmer/dashboard')} />
      </main>
    </div>
  );
};

export default FarmerPaymentsPage;
