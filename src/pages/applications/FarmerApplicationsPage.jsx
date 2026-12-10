import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Wrench, 
  Award, 
  Phone, 
  RefreshCw,
  Filter,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Button from '../../components/common/Button';

export const FarmerApplicationsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [farmerJobs, setFarmerJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Load farmer's jobs for filter dropdown
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const jobs = await api.getFarmerJobs();
        setFarmerJobs(jobs || []);
      } catch (e) {
        console.error('Failed to load farmer jobs:', e);
      }
    };
    fetchJobs();
  }, []);

  // Fetch received applications
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedJobId) params.job_id = parseInt(selectedJobId);
      if (statusFilter !== 'ALL') params.status = statusFilter;

      const data = await api.getFarmerApplications(params);
      setApplications(data || []);
    } catch (err) {
      console.error('Failed to load farmer applications:', err);
      setFeedback({ type: 'error', message: err.message || 'Unable to load applications.' });
    } finally {
      setLoading(false);
    }
  }, [selectedJobId, statusFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleAccept = async (appId) => {
    try {
      setProcessingId(appId);
      await api.acceptApplication(appId);
      setFeedback({ 
        type: 'success', 
        message: 'Worker application accepted successfully! Booking confirmed and vacancies updated.' 
      });
      fetchApplications();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to accept application.' });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (appId) => {
    if (!window.confirm('Are you sure you want to decline this applicant?')) return;
    try {
      setProcessingId(appId);
      await api.rejectApplication(appId);
      setFeedback({ type: 'success', message: 'Application rejected.' });
      fetchApplications();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to reject application.' });
    } finally {
      setProcessingId(null);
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
                Farmer Workspace
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/farmer/dashboard"
              className="text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 px-3.5 py-2 rounded-xl border border-forest-200 transition-colors"
            >
              Farmer Dashboard
            </Link>
            <Link
              to="/bookings"
              className="text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 px-3.5 py-2 rounded-xl transition-colors shadow-xs"
            >
              Crew Bookings
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-forest-800 to-forest-700 rounded-3xl p-6 sm:p-8 text-white shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs text-fresh-300 font-bold bg-forest-900/60 px-3 py-1 rounded-full">
              <Users className="w-3.5 h-3.5" />
              <span>Candidate Screening & Crew Selection</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              Worker Applications Received
            </h1>
            <p className="text-xs sm:text-sm text-stone-200">
              Review applicant experience, equipment operation skills, verify wage expectations, and hire workers for your posted farm tasks.
            </p>
          </div>

          <Link
            to="/farmer/dashboard"
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-2xl text-xs font-bold border border-white/20 transition-all self-start sm:self-auto"
          >
            ← Back to Dashboard
          </Link>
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

        {/* Filter Controls Row */}
        <div className="bg-white p-4 rounded-3xl border border-forest-100 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {/* Job Filter Dropdown */}
            <div className="w-full sm:w-64">
              <select
                value={selectedJobId}
                onChange={(e) => setSelectedJobId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white outline-hidden focus:border-forest-600"
              >
                <option value="">All Posted Farm Jobs</option>
                {farmerJobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    #JOB-{String(j.id).padStart(4, '0')} - {j.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Tabs */}
            <div className="inline-flex bg-cream-100 p-1 rounded-xl border border-stone-200 text-xs font-bold">
              {['ALL', 'Pending', 'Accepted', 'Rejected'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    statusFilter === tab
                      ? 'bg-forest-800 text-white shadow-xs'
                      : 'text-stone-600 hover:text-forest-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={() => fetchApplications()}
            className="p-2 text-stone-500 hover:text-forest-700 bg-stone-50 rounded-xl border border-stone-200 self-end sm:self-auto"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-forest-100 shadow-soft">
            <div className="w-8 h-8 border-3 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-forest-900">Loading received applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-forest-200 shadow-soft space-y-3">
            <Users className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="text-base font-bold text-forest-900">No applications received yet</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              When agricultural workers and machinery operators apply for your jobs, their profiles and wage quotes will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4"
              >
                {/* Header: Candidate Info & Status */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-forest-100 flex items-center justify-center text-forest-800 font-black text-base border border-forest-200">
                      {app.worker_name?.charAt(0) || 'W'}
                    </div>
                    <div>
                      <h3 className="text-base font-black text-forest-900">
                        {app.worker_name}
                      </h3>
                      <p className="text-xs text-stone-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>{app.worker_village}, {app.worker_district}</span>
                      </p>
                    </div>
                  </div>

                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${getStatusBadge(app.status)}`}>
                    {app.status}
                  </span>
                </div>

                {/* Target Job Info Banner */}
                <div className="p-3 bg-cream-100 rounded-2xl border border-forest-100 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-forest-900">
                    <span className="truncate max-w-[250px]">Applied for: {app.job_title}</span>
                    <span className="text-[10px] uppercase bg-white px-2 py-0.5 rounded border border-stone-200">
                      {app.crop_type}
                    </span>
                  </div>
                  <div className="text-stone-500 flex items-center justify-between text-[11px]">
                    <span>Work Date: {app.work_date}</span>
                    <span>Offered: ₹{app.wage_per_worker}/{app.wage_type}</span>
                  </div>
                </div>

                {/* Candidate Qualifications Grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Experience</span>
                    <strong className="text-forest-900">{app.worker_experience_years || 0} Years in Field</strong>
                  </div>

                  <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-stone-400 block">Expected Wage Quote</span>
                    <strong className="text-forest-900">₹{app.expected_wage?.toLocaleString('en-IN')} / {app.wage_type}</strong>
                  </div>
                </div>

                {/* Worker Skills Pills */}
                {app.worker_skills && app.worker_skills.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">Worker Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {app.worker_skills.map((s, idx) => (
                        <span key={idx} className="text-[10px] bg-fresh-50 border border-fresh-200 text-forest-800 px-2 py-0.5 rounded font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Equipment Abilities */}
                {app.worker_equipment_abilities && app.worker_equipment_abilities.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase text-stone-400 block">Equipment Operated:</span>
                    <div className="flex flex-wrap gap-1">
                      {app.worker_equipment_abilities.map((eq, idx) => (
                        <span key={idx} className="text-[10px] bg-stone-100 text-stone-700 px-2 py-0.5 rounded font-medium">
                          ⚙ {eq}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Candidate Notes */}
                {(app.experience_summary || app.cover_note) && (
                  <div className="p-3 bg-stone-50 rounded-xl text-xs text-stone-600 space-y-1">
                    {app.experience_summary && (
                      <p><strong className="text-stone-800">Experience Note:</strong> {app.experience_summary}</p>
                    )}
                    {app.cover_note && (
                      <p><strong className="text-stone-800">Message:</strong> {app.cover_note}</p>
                    )}
                  </div>
                )}

                {/* Worker Mobile if Accepted */}
                {app.status === 'Accepted' && app.worker_mobile && (
                  <div className="p-3 bg-fresh-50 border border-fresh-200 rounded-xl flex items-center justify-between text-xs text-forest-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-fresh-700" />
                      Worker Mobile: {app.worker_mobile}
                    </span>
                    <Link to="/bookings" className="text-xs font-bold text-fresh-800 underline">
                      Manage Booking →
                    </Link>
                  </div>
                )}

                {/* Actions */}
                {app.status === 'Pending' && (
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      disabled={processingId === app.id}
                      onClick={() => handleReject(app.id)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-stone-600 hover:text-red-700 hover:bg-red-50 border border-stone-200 transition-colors"
                    >
                      Reject
                    </button>

                    <button
                      type="button"
                      disabled={processingId === app.id}
                      onClick={() => handleAccept(app.id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-fresh-600 hover:bg-fresh-700 transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{processingId === app.id ? 'Accepting...' : 'Accept & Book'}</span>
                    </button>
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

export default FarmerApplicationsPage;
