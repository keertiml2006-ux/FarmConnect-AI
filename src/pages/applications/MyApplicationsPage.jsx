import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  ArrowRight, 
  RefreshCw,
  Phone,
  RotateCcw,
  Sparkles,
  Eye
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import LanguageSelector from '../../components/common/LanguageSelector';
import OverflowMenu from '../../components/common/OverflowMenu';

export const MyApplicationsPage = () => {
  const { user } = useAuth();
  const { t } = useAccessibility();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      if (statusFilter !== 'ALL') {
        params.status = statusFilter;
      }
      const data = await api.getWorkerApplications(params);
      setApplications(data || []);
    } catch (err) {
      console.error('Failed to load worker applications:', err);
      setError(err.message || 'Unable to retrieve applications.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleWithdraw = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await api.withdrawApplication(applicationId);
      setActionSuccess('Application withdrawn successfully.');
      fetchApplications();
      setTimeout(() => setActionSuccess(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to withdraw application.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Accepted':
        return 'bg-fresh-100 text-forest-800 border-fresh-300';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Rejected':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'Withdrawn':
        return 'bg-stone-100 text-stone-600 border-stone-300';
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
                Workforce Applications
              </span>
            </div>
          </Link>

          <LanguageSelector />
        </div>
      </header>

      <DashboardNavigation role="worker" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-forest-800 to-forest-700 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs text-fresh-300 font-bold bg-forest-900/60 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Application Tracking System</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              My Job Applications
            </h1>
            <p className="text-xs sm:text-sm text-stone-200">
              Track responses from farmers, manage pending offers, and view confirmed workforce bookings.
            </p>
          </div>

          <Link
            to="/jobs/discover"
            className="px-5 py-2.5 bg-fresh-500 hover:bg-fresh-600 text-white rounded-2xl text-xs font-bold shadow-md transition-all self-start sm:self-auto"
          >
            + Apply for More Jobs
          </Link>
        </div>

        {/* Action success alert */}
        {actionSuccess && (
          <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-900 text-xs sm:text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-fresh-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Status Filter Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex bg-white p-1 rounded-2xl border border-forest-100 shadow-soft overflow-x-auto">
            {['ALL', 'Pending', 'Accepted', 'Rejected', 'Withdrawn'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-forest-800 text-white shadow-xs'
                    : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
                }`}
              >
                {tab === 'ALL' ? 'All Applications' : tab}
              </button>
            ))}
          </div>

          <button
            onClick={() => fetchApplications()}
            className="p-2 text-stone-500 hover:text-forest-700 bg-white rounded-xl border border-stone-200 self-end sm:self-auto"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-forest-100 shadow-soft">
            <div className="w-8 h-8 border-3 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-forest-900">Retrieving application statuses...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-forest-200 shadow-soft space-y-4">
            <Briefcase className="w-12 h-12 text-stone-300 mx-auto" />
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-base font-bold text-forest-900">
                {statusFilter === 'ALL' ? 'No applications submitted yet' : `No applications with status "${statusFilter}"`}
              </h3>
              <p className="text-xs text-stone-500">
                Explore available agricultural tasks on the job board to submit your first application.
              </p>
            </div>
            <Link
              to="/jobs/discover"
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest-800 text-white rounded-xl text-xs font-bold"
            >
              Browse Available Jobs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-fresh-50 text-forest-800 border border-fresh-200 px-2.5 py-0.5 rounded-md">
                      {app.crop_type} • {app.activity}
                    </span>
                    <h3 className="text-base font-black text-forest-900 mt-1">
                      {app.job_title}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Farmer: <strong>{app.farmer_name}</strong> ({app.farmer_village}, {app.farmer_district})
                    </p>
                  </div>

                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(app.status)}`}>
                    {app.status}
                  </span>
                </div>

                {/* Key Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs pt-1 border-t border-stone-100 text-stone-600">
                  <div>
                    <span className="text-stone-400 block text-[10px] font-bold uppercase">Work Date</span>
                    <strong className="text-forest-900">{app.work_date}</strong>
                  </div>
                  <div>
                    <span className="text-stone-400 block text-[10px] font-bold uppercase">Expected Wage</span>
                    <strong className="text-forest-900">₹{app.expected_wage?.toLocaleString('en-IN')} / {app.wage_type}</strong>
                  </div>
                  <div>
                    <span className="text-stone-400 block text-[10px] font-bold uppercase">Applied Date</span>
                    <span className="text-stone-700">
                      {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                </div>

                {/* Experience / Notes */}
                {(app.experience_summary || app.cover_note) && (
                  <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-600 space-y-1">
                    {app.experience_summary && (
                      <p><strong className="text-stone-800">Experience:</strong> {app.experience_summary}</p>
                    )}
                    {app.cover_note && (
                      <p><strong className="text-stone-800">Note:</strong> {app.cover_note}</p>
                    )}
                  </div>
                )}

                {/* Farmer Contact if Accepted */}
                {app.status === 'Accepted' && app.farmer_mobile && (
                  <div className="p-3 bg-fresh-50 border border-fresh-200 rounded-xl flex items-center justify-between text-xs text-forest-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-fresh-700" />
                      Farmer Contact: {app.farmer_mobile}
                    </span>
                    <Link
                      to="/bookings"
                      className="text-xs font-bold text-fresh-800 underline"
                    >
                      View Booking →
                    </Link>
                  </div>
                )}

                {/* Card Action Buttons */}
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
                  <Link
                    to={`/jobs/${app.job_id}`}
                    className="text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                  >
                    View Original Job Posting
                  </Link>

                  <OverflowMenu
                    label={t('navMore')}
                    items={[
                      { label: 'View job details', icon: Eye, to: `/jobs/${app.job_id}` },
                      ...(app.status === 'Pending'
                        ? [{
                          label: 'Withdraw application',
                          icon: XCircle,
                          destructive: true,
                          onSelect: () => handleWithdraw(app.id)
                        }]
                        : [])
                    ]}
                  />
                </div>

              </div>
            ))}
          </div>
        )}

      </main>

    </div>
  );
};

export default MyApplicationsPage;
