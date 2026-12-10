import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  DollarSign, 
  CheckCircle2, 
  XCircle, 
  Phone, 
  RefreshCw, 
  ShieldCheck, 
  AlertCircle,
  Briefcase,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import LanguageSelector from '../../components/common/LanguageSelector';
import OverflowMenu from '../../components/common/OverflowMenu';

export const BookingManagementPage = () => {
  const { user, logout } = useAuth();
  const { t } = useAccessibility();
  const navigate = useNavigate();
  const isFarmer = user?.role === 'farmer';
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      const data = await api.getBookings(params);
      setBookings(data || []);
    } catch (err) {
      console.error('Failed to load bookings:', err);
      setFeedback({ type: 'error', message: err.message || 'Unable to retrieve bookings.' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleComplete = async (bookingId) => {
    try {
      setProcessingId(bookingId);
      await api.completeBooking(bookingId);
      setFeedback({ type: 'success', message: 'Shift marked as Completed and verified wage recorded.' });
      fetchBookings();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to complete booking.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking? This will reopen the vacancy.')) return;
    try {
      setProcessingId(bookingId);
      await api.cancelBooking(bookingId);
      setFeedback({ type: 'success', message: 'Booking cancelled and vacancy reopened.' });
      fetchBookings();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to cancel booking.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/register', { replace: true });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Completed':
        return 'bg-fresh-100 text-forest-800 border-fresh-300';
      case 'Cancelled':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">
      
      {/* Header */}
      <header className="bg-white border-b border-forest-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-700 flex items-center justify-center text-white shadow-xs">
              <Sprout className="w-5 h-5 text-fresh-400" />
            </div>
            <div>
              <span className="text-lg font-black text-forest-900 leading-none block">
                FarmConnect<span className="text-fresh-500">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">
                Workforce Bookings
              </span>
            </div>
          </Link>

          <LanguageSelector />
        </div>
      </header>

      <DashboardNavigation role={isFarmer ? 'farmer' : 'worker'} activeItem="bookings" onLogout={handleLogout} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-forest-800 to-forest-700 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-fresh-300 font-bold bg-forest-900/60 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Confirmed Agricultural Contracts</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              Workforce Booking Management
            </h1>
            <p className="text-xs sm:text-sm text-stone-200">
              {isFarmer 
                ? 'Review confirmed workers hired for your plots, verify shift attendance, and record completion.'
                : 'Track confirmed work dates, farmer plot locations, and completed shifts.'}
            </p>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs animate-fadeIn ${
            feedback.type === 'success' ? 'bg-fresh-50 border-fresh-200 text-forest-900' : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-fresh-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback({ type: '', message: '' })} className="text-xs font-bold text-stone-400">
              Dismiss
            </button>
          </div>
        )}

        {/* Status Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex bg-white p-1 rounded-2xl border border-forest-100 shadow-soft overflow-x-auto">
            {['ALL', 'Confirmed', 'Completed', 'Cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-forest-800 text-white shadow-xs'
                    : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
                }`}
              >
                {tab === 'ALL' ? 'All Bookings' : tab}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchBookings()}
            className="p-2 text-stone-500 hover:text-forest-700 bg-white rounded-xl border border-stone-200 self-end sm:self-auto"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-forest-100 shadow-soft">
            <div className="w-8 h-8 border-3 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-forest-900">Loading workforce booking records...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-forest-200 shadow-soft space-y-3">
            <Briefcase className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="text-base font-bold text-forest-900">No bookings found</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              {isFarmer 
                ? 'Accepted job applications will automatically generate confirmed bookings here.' 
                : 'When farmers accept your applications, confirmed job bookings will appear here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-fresh-50 text-forest-800 border border-fresh-200 px-2.5 py-0.5 rounded-md">
                      {b.crop_type} • {b.activity}
                    </span>
                    <h3 className="text-base font-black text-forest-900 mt-1">
                      {b.job_title}
                    </h3>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(b.status)}`}>
                      {b.status}
                    </span>
                    <OverflowMenu
                      label={t('navMore')}
                      items={[
                        ...(b.job_id
                          ? [{ label: 'View job details', icon: Eye, to: `/jobs/${b.job_id}` }]
                          : []),
                        ...((isFarmer ? b.worker_mobile : b.farmer_mobile)
                          ? [{
                            label: isFarmer ? 'Contact worker' : 'Contact farmer',
                            icon: Phone,
                            href: `tel:${isFarmer ? b.worker_mobile : b.farmer_mobile}`
                          }]
                          : []),
                        ...(b.status === 'Confirmed'
                          ? [{
                            label: 'Cancel booking',
                            icon: XCircle,
                            destructive: true,
                            onSelect: () => handleCancel(b.id)
                          }]
                          : [])
                      ]}
                    />
                  </div>
                </div>

                {/* Counterparty & Contact */}
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-stone-500 font-medium">
                      {isFarmer ? 'Assigned Worker:' : 'Hiring Farmer:'}
                    </span>
                    <strong className="text-forest-900">
                      {isFarmer ? b.worker_name : b.farmer_name}
                    </strong>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-stone-200/60">
                    <span className="text-stone-500 font-medium flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      Contact Mobile:
                    </span>
                    <strong className="text-fresh-800">
                      {isFarmer ? b.worker_mobile : b.farmer_mobile}
                    </strong>
                  </div>
                </div>

                {/* Schedule & Location Details */}
                <div className="grid grid-cols-2 gap-2 text-xs text-stone-600">
                  <div className="bg-cream-100 p-2.5 rounded-xl border border-forest-100">
                    <span className="text-stone-400 block text-[10px] font-bold uppercase">Work Date</span>
                    <strong className="text-forest-900 flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3 h-3 text-forest-600" />
                      {b.work_date}
                    </strong>
                  </div>

                  <div className="bg-cream-100 p-2.5 rounded-xl border border-forest-100">
                    <span className="text-stone-400 block text-[10px] font-bold uppercase">Agreed Wage</span>
                    <strong className="text-forest-900 flex items-center gap-1 mt-0.5">
                      <DollarSign className="w-3 h-3 text-forest-600" />
                      ₹{b.agreed_wage?.toLocaleString('en-IN')} / {b.wage_type}
                    </strong>
                  </div>
                </div>

                <div className="text-xs text-stone-600 flex items-center gap-1.5 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  <span className="truncate">{b.work_location}</span>
                </div>

                {/* Action buttons */}
                {b.status === 'Confirmed' && (
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2.5">
                    {isFarmer && (
                      <button
                        type="button"
                        disabled={processingId === b.id}
                        onClick={() => handleComplete(b.id)}
                        className="px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-fresh-600 hover:bg-fresh-700 shadow-xs transition-colors flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sign Off / Mark Completed</span>
                      </button>
                    )}
                  </div>
                )}

              </div>
            ))}
          </div>
        )}

      </main>

    </div>
  );
};

export default BookingManagementPage;
