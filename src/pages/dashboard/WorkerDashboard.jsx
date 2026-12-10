import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Briefcase, 
  Calendar, 
  MapPin, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  User, 
  LogOut, 
  Sparkles, 
  RefreshCw, 
  ChevronRight, 
  AlertCircle, 
  Wrench, 
  Layers,
  ArrowRight,
  ShieldCheck,
  Bell,
  Send,
  X,
  ChevronDown,
  ChevronUp,
  Volume2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import Button from '../../components/common/Button';
import LanguageSelector from '../../components/common/LanguageSelector';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import WorkerAttendanceSection from '../../components/attendance/WorkerAttendanceSection';
import WorkerEarningsSection from '../../components/payments/WorkerEarningsSection';

export const WorkerDashboard = () => {
  const { user, logout } = useAuth();
  const { t, speak } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation tab state: 'overview' | 'attendance' | 'earnings'
  const [activeTab, setActiveTab] = useState('overview');

  const [summary, setSummary] = useState(null);
  const [availableJobs, setAvailableJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');

  // Application modal state
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [expectedWage, setExpectedWage] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);
  const [appModalError, setAppModalError] = useState('');

  // Expanded explanations state
  const [expandedJobId, setExpandedJobId] = useState(null);

  const loadWorkerDashboard = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [summaryData, availableJobsData, recommendedJobsData] = await Promise.all([
        api.getWorkerDashboardSummary(),
        api.getFarmerJobs({ status: 'Active', my_jobs_only: false }),
        api.getRecommendedJobsForWorker().catch(() => [])
      ]);

      setSummary(summaryData);
      setAvailableJobs(availableJobsData || []);
      setRecommendedJobs(recommendedJobsData || []);
    } catch (err) {
      console.error('Failed to load worker dashboard summary:', err);
      setError(err.message || 'Unable to connect to workforce database.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWorkerDashboard();
  }, [loadWorkerDashboard]);

  useEffect(() => {
    const section = location.hash === '#notifications' ? 'notifications' : 'recommended-jobs';
    if (location.pathname === '/worker/dashboard' && ['#notifications', '#recommended-jobs'].includes(location.hash)) {
      setActiveTab('overview');
      window.setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [location.hash, location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/register', { replace: true });
  };

  const handleOpenRecommendations = () => {
    setActiveTab('overview');
    window.setTimeout(() => {
      document.getElementById('recommended-jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleOpenNotifications = () => {
    setActiveTab('overview');
    window.setTimeout(() => {
      document.getElementById('notifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleOpenApplyModal = (job) => {
    setApplyModalJob({ ...job, job_id: job.job_id || job.id });
    setExpectedWage(job.wage_per_worker || 550);
    setExperienceSummary('');
    setCoverNote('');
    setAppModalError('');
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (!applyModalJob) return;

    try {
      setSubmittingApp(true);
      setAppModalError('');
      await api.applyForJob({
        job_id: applyModalJob.job_id,
        expected_wage: parseFloat(expectedWage),
        experience_summary: experienceSummary.trim() || undefined,
        cover_note: coverNote.trim() || undefined
      });

      setFeedbackSuccess(t('applicationSuccess'));
      speak(t('applicationSuccess'));
      setApplyModalJob(null);
      await loadWorkerDashboard(true);
      setTimeout(() => setFeedbackSuccess(''), 6000);
    } catch (err) {
      setAppModalError(err.message || 'Failed to submit application.');
    } finally {
      setSubmittingApp(false);
    }
  };

  const getMatchScoreBadge = (pct) => {
    if (pct >= 85) return 'bg-fresh-600 text-white';
    if (pct >= 70) return 'bg-fresh-500 text-white';
    if (pct >= 50) return 'bg-amber-500 text-white';
    return 'bg-stone-500 text-white';
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">
      
      {/* Top Header */}
      <header className="bg-white border-b border-forest-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-700 flex items-center justify-center text-white shadow-xs">
              <Users className="w-5 h-5 text-fresh-400" />
            </div>
            <div>
              <span className="text-lg font-black text-forest-900 leading-none block">
                FarmConnect<span className="text-fresh-500">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400">
                Worker & Operator Hub
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <LanguageSelector />
            <button
              onClick={() => loadWorkerDashboard(true)}
              disabled={refreshing}
              className="p-2 text-stone-600 hover:text-forest-700 hover:bg-forest-50 rounded-xl transition-colors"
              title="Refresh Dashboard"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <DashboardNavigation
        role="worker"
        onLogout={handleLogout}
        onOpenRecommendations={handleOpenRecommendations}
        onOpenNotifications={handleOpenNotifications}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8 space-y-6">
        
        {/* Welcome Greeting Banner */}
        <div className="bg-gradient-to-r from-forest-800 via-forest-700 to-forest-800 rounded-3xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 bg-forest-900/60 border border-forest-600/80 px-3 py-1 rounded-full text-xs font-semibold text-fresh-300">
              <span className="w-2 h-2 rounded-full bg-fresh-400 animate-pulse" />
              <span>Verified Agricultural Worker</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              {summary?.welcome_message || `Namaskara, ${user?.full_name || 'Worker'}!`}
            </h1>

            <p className="text-xs sm:text-sm text-stone-200 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-fresh-400 shrink-0" />
              <span>
                {user?.village || summary?.village || 'Mandya'}, {user?.district || summary?.district || 'Karnataka'}
              </span>
            </p>
          </div>

          <div className="relative z-10">
            <Link
              to="/jobs/discover"
              className="min-h-14 bg-fresh-500 hover:bg-fresh-600 text-white font-black px-6 py-4 rounded-2xl text-base transition-all shadow-md hover:shadow-lg inline-flex items-center gap-3 transform active:scale-95"
            >
              <Briefcase className="w-6 h-6" aria-hidden="true" />
              <span>{t('navFindJobs')}</span>
            </Link>
          </div>
        </div>

        <section aria-label={t('workerDashboard')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: t('navFindJobs'), icon: Briefcase, to: '/jobs/discover' },
            { label: t('navRecommended'), icon: Sparkles, onClick: handleOpenRecommendations },
            { label: t('navApplications'), icon: CheckCircle2, to: '/worker/applications' },
            { label: t('navBookings'), icon: Calendar, to: '/bookings' },
            { label: t('navAttendance'), icon: Clock, to: '/worker/attendance' },
            { label: t('navEarnings'), icon: DollarSign, to: '/worker/earnings' }
          ].map(({ label, icon: Icon, to, onClick }) => {
            const cardClass = 'flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-forest-100 bg-white p-4 text-center text-base font-extrabold text-forest-900 shadow-soft transition hover:border-fresh-400 hover:shadow-card focus:outline-none focus:ring-2 focus:ring-fresh-500';
            const contents = (
              <>
                <Icon className="h-7 w-7 text-forest-700" aria-hidden="true" />
                <span>{label}</span>
              </>
            );
            return to ? (
              <Link key={label} to={to} className={cardClass}>{contents}</Link>
            ) : (
              <button key={label} type="button" onClick={onClick} className={cardClass}>{contents}</button>
            );
          })}
        </section>

        {/* Dynamic Alerts */}
        {feedbackSuccess && (
          <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-900 text-xs sm:text-sm flex items-center gap-2.5 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-fresh-600 shrink-0" />
            <span className="font-semibold">{feedbackSuccess}</span>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
            <button 
              onClick={() => loadWorkerDashboard()}
              className="px-3 py-1 bg-red-100 hover:bg-red-200 rounded-lg text-xs font-bold text-red-800"
            >
              Retry
            </button>
          </div>
        )}

        <details className="rounded-2xl border border-forest-100 bg-white p-4 shadow-soft">
          <summary className="cursor-pointer text-sm font-bold text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh-500">
            Show my activity totals
          </summary>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-6">
          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Available Jobs</span>
            <div className="text-2xl sm:text-3xl font-black text-forest-900">
              {loading ? '-' : (summary?.total_available_jobs ?? 0)}
            </div>
            <span className="text-[11px] text-fresh-700 font-semibold block">In Karnataka Grid</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Applied Jobs</span>
            <div className="text-2xl sm:text-3xl font-black text-forest-900">
              {loading ? '-' : (summary?.applied_jobs ?? 0)}
            </div>
            <span className="text-[11px] text-stone-500 font-medium block">Total submissions</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Accepted Jobs</span>
            <div className="text-2xl sm:text-3xl font-black text-fresh-700">
              {loading ? '-' : (summary?.accepted_jobs ?? 0)}
            </div>
            <span className="text-[11px] text-fresh-700 font-semibold block">Confirmed offers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Pending Offers</span>
            <div className="text-2xl sm:text-3xl font-black text-amber-600">
              {loading ? '-' : (summary?.pending_applications ?? 0)}
            </div>
            <span className="text-[11px] text-amber-700 font-medium block">Under farmer review</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Completed Shifts</span>
            <div className="text-2xl sm:text-3xl font-black text-forest-900">
              {loading ? '-' : (summary?.completed_jobs ?? 0)}
            </div>
            <span className="text-[11px] text-stone-500 font-medium block">Signed off by farmer</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Total Earnings</span>
            <div className="text-xl sm:text-2xl font-black text-forest-900 truncate">
              {loading ? '-' : `₹${(summary?.total_earnings || 0).toLocaleString('en-IN')}`}
            </div>
            <span className="text-[11px] text-fresh-700 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Recorded wages
            </span>
          </div>
        </div>
        </details>

        {/* All available jobs posted by active farmers */}
        <section className="space-y-4" aria-labelledby="available-jobs-heading">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="available-jobs-heading" className="text-lg font-black text-forest-900">
                {t('availableJobs')}
              </h2>
              <p className="text-xs text-stone-500">
                {t('jobsSubtitle')}
              </p>
            </div>
            <Link
              to="/jobs/discover"
              className="text-xs font-bold text-forest-800 hover:text-forest-900 underline"
            >
              {t('browseJobs')} →
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-forest-100 shadow-soft">
              <RefreshCw className="w-7 h-7 text-forest-700 animate-spin mx-auto mb-2" />
              <p className="text-base font-bold text-forest-900">{t('loadingJobs')}</p>
            </div>
          ) : availableJobs.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-forest-200 shadow-soft">
              <Briefcase className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <p className="text-base font-bold text-forest-900">{t('noJobs')}</p>
              <p className="text-xs text-stone-500 mt-1">
                {t('noJobsHelp')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {availableJobs.map((job) => {
                const hasApplied = (summary?.my_applications || []).some(
                  (application) => Number(application.job_id) === Number(job.id)
                );
                const postingDate = job.posting_date || job.created_at;
                const jobAudio = [
                  job.title,
                  job.description,
                  `${t('location')}: ${job.work_location}`,
                  `${t('openings')}: ${job.vacancies}`,
                  `${t('workDate')}: ${job.work_date}`,
                  `${t('wage')}: ${job.wage_per_worker} ${job.wage_type}`,
                  job.field_condition && `${t('fieldCondition')}: ${job.field_condition}`,
                  job.scope_of_work && `${t('scopeOfWork')}: ${job.scope_of_work}`,
                  job.expected_age && `${t('expectedAge')}: ${job.expected_age}`,
                  job.expected_deliverables && `${t('expectedDeliverables')}: ${job.expected_deliverables}`,
                  job.amenities_provisions && `${t('amenities')}: ${job.amenities_provisions}`,
                  job.duration && `${t('duration')}: ${job.duration}`
                ].filter(Boolean).join('. ');

                return (
                  <article
                    key={job.id}
                    className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all flex flex-col gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider bg-fresh-50 text-forest-800 border border-fresh-200 px-2 py-1 rounded-md">
                            {job.crop_type} · {job.activity}
                          </span>
                          {hasApplied && (
                            <span className="text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-1 rounded-md">
                              {t('alreadyApplied')}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-stone-500">
                          {t('posted')} {postingDate ? new Date(postingDate).toLocaleDateString('en-IN') : ''}
                        </span>
                      </div>
                      <h3 className="text-base font-black text-forest-900 leading-snug">{job.title}</h3>
                      <p className="text-sm text-stone-700 line-clamp-3">{job.description}</p>
                      <button
                        type="button"
                        onClick={() => speak(jobAudio)}
                        className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-forest-50 px-4 py-2 text-sm font-bold text-forest-800 hover:bg-forest-100 focus:outline-none focus:ring-2 focus:ring-fresh-500"
                      >
                        <Volume2 className="w-5 h-5" aria-hidden="true" />
                        {t('listen')}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="rounded-xl bg-cream-50 p-2.5">
                        <span className="block text-xs uppercase font-bold text-stone-600">{t('location')}</span>
                        <span className="text-stone-700">{job.work_location}</span>
                      </div>
                      <div className="rounded-xl bg-cream-50 p-2.5">
                        <span className="block text-xs uppercase font-bold text-stone-600">{t('openings')}</span>
                        <span className="font-bold text-forest-800">{job.vacancies} workers</span>
                      </div>
                      <div className="rounded-xl bg-cream-50 p-2.5">
                        <span className="block text-xs uppercase font-bold text-stone-600">{t('workDate')}</span>
                        <span className="text-stone-700">{job.work_date}</span>
                      </div>
                      <div className="rounded-xl bg-cream-50 p-2.5">
                        <span className="block text-xs uppercase font-bold text-stone-600">{t('wage')}</span>
                        <span className="font-bold text-forest-800">
                          ₹{Number(job.wage_per_worker).toLocaleString('en-IN')} / {job.wage_type}
                        </span>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center gap-2 pt-2 border-t border-stone-100">
                      <Link
                        to={`/jobs/${job.id}`}
                        className="min-h-12 flex-1 text-center px-3 py-3 rounded-xl border border-forest-200 text-forest-800 hover:bg-forest-50 text-sm font-bold transition-colors"
                      >
                        {t('viewJob')}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Module Section Tabs: Job Recommendations vs My Attendance vs My Earnings */}
        <div className="flex items-center gap-3 border-b border-stone-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-forest-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Recommended Jobs & Tasks</span>
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'attendance'
                ? 'bg-forest-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>My Attendance</span>
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'earnings'
                ? 'bg-forest-800 text-white shadow-xs'
                : 'text-stone-600 hover:text-forest-900 hover:bg-forest-50'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>My Earnings & Payments</span>
          </button>
        </div>

        {/* Tab 1: My Attendance View */}
        {activeTab === 'attendance' && (
          <WorkerAttendanceSection />
        )}

        {/* Tab 2: My Earnings View */}
        {activeTab === 'earnings' && (
          <WorkerEarningsSection />
        )}

        {/* Tab 3: Overview Grid */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Main Column: AI Recommended Jobs & Bookings (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* SECTION: AI Recommended Jobs for Worker */}
            <div id="recommended-jobs" className="scroll-mt-24 bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-100">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-forest-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-fresh-600" />
                    <span>AI Recommended Jobs for You</span>
                  </h3>
                  <p className="text-xs text-stone-500">
                    Ranked by matching your skills, farm location, machinery abilities, and wage preferences
                  </p>
                </div>

                <Link
                  to="/jobs/discover"
                  className="text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                >
                  Browse Full Job Board →
                </Link>
              </div>

              {recommendedJobs.length === 0 ? (
                <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-xs text-stone-500 space-y-2">
                  <Sparkles className="w-8 h-8 text-stone-300 mx-auto" />
                  <p>No active jobs currently match your profile parameters.</p>
                  <Link
                    to="/worker/profile"
                    className="inline-block text-xs font-bold text-fresh-700 hover:underline"
                  >
                    Update your skills & machinery certifications to get recommendations →
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {recommendedJobs.slice(0, 5).map((job) => {
                    const isExpanded = expandedJobId === job.job_id;

                    return (
                      <div
                        key={job.job_id}
                        className="p-5 rounded-2xl border border-forest-100 bg-white hover:shadow-card transition-all space-y-3.5"
                      >
                        {/* Header: Title, Percentage & Wage */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-fresh-50 text-forest-800 border border-fresh-200 px-2 py-0.5 rounded">
                                {job.crop_type} • {job.activity}
                              </span>
                              <span className="text-[10px] font-mono font-bold text-stone-400">
                                #JOB-{String(job.job_id).padStart(4, '0')}
                              </span>
                            </div>

                            <h4 className="text-base font-bold text-forest-900">
                              <Link to={`/jobs/${job.job_id}`} className="hover:text-fresh-700 transition-colors">
                                {job.title}
                              </Link>
                            </h4>

                            <p className="text-xs text-stone-500 flex items-center gap-1.5">
                              <span>Farmer: <strong>{job.farmer_name}</strong></span>
                              <span>•</span>
                              <MapPin className="w-3.5 h-3.5 text-stone-400" />
                              <span className="truncate">{job.work_location}</span>
                            </p>
                          </div>

                          {/* Match Percentage Badge */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                            <div className={`px-3 py-1 rounded-2xl font-black text-xs flex items-center gap-1.5 shadow-xs ${getMatchScoreBadge(job.matching_percentage)}`}>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{job.matching_percentage}% Match</span>
                            </div>

                            <strong className="text-sm font-black text-forest-900">
                              ₹{job.wage_per_worker?.toLocaleString('en-IN')}
                              <span className="text-[11px] font-normal text-stone-500 ml-0.5">/{job.wage_type}</span>
                            </strong>
                          </div>
                        </div>

                        {/* Schedule & Vacancy Bar */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-stone-600 bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                          <div>
                            <span className="text-[10px] font-bold uppercase text-stone-400 block">Work Date</span>
                            <span className="font-semibold text-stone-800">{job.work_date}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-stone-400 block">Duration</span>
                            <span className="font-semibold text-stone-800">{job.duration}</span>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold uppercase text-stone-400 block">Open Vacancies</span>
                            <span className="font-bold text-amber-700">{job.vacancies} openings</span>
                          </div>
                        </div>

                        {/* AI Matching Explanation Box */}
                        <div className="bg-cream-100 p-3 rounded-xl border border-forest-100 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-forest-900 flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-fresh-600" />
                              Why you match:
                            </span>
                            <button
                              type="button"
                              onClick={() => setExpandedJobId(isExpanded ? null : job.job_id)}
                              className="text-[11px] text-stone-500 hover:text-forest-900 font-bold flex items-center gap-0.5"
                            >
                              <span>{isExpanded ? 'Less' : 'Breakdown'}</span>
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          </div>

                          <ul className="text-xs text-stone-700 space-y-1 list-disc list-inside">
                            {job.reasons.slice(0, isExpanded ? job.reasons.length : 2).map((r, i) => (
                              <li key={i} className="leading-snug">{r}</li>
                            ))}
                          </ul>

                          {isExpanded && job.score_breakdown && (
                            <div className="pt-2 border-t border-stone-200/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-stone-600">
                              <div>Skills: <strong>{job.score_breakdown.skills}%</strong></div>
                              <div>Location: <strong>{job.score_breakdown.location}%</strong></div>
                              <div>Experience: <strong>{job.score_breakdown.experience}%</strong></div>
                              <div>Availability: <strong>{job.score_breakdown.availability}%</strong></div>
                              <div>Wage: <strong>{job.score_breakdown.wage}%</strong></div>
                              <div>Equipment: <strong>{job.score_breakdown.equipment}%</strong></div>
                            </div>
                          )}
                        </div>

                        {/* Card Action */}
                        <div className="flex items-center justify-between pt-1">
                          <Link
                            to={`/jobs/${job.job_id}`}
                            className="text-xs font-bold text-forest-800 hover:underline"
                          >
                            View Full Job Specs →
                          </Link>

                          {job.has_applied ? (
                            <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-xl">
                              Applied ({job.application_status})
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenApplyModal(job)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 bg-fresh-600 hover:bg-fresh-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Apply Now</span>
                            </button>
                          )}
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upcoming Confirmed Bookings */}
            <div id="notifications" className="scroll-mt-24 bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-forest-700" />
                    <span>Upcoming Confirmed Assignments</span>
                  </h3>
                  <p className="text-xs text-stone-500">
                    Jobs accepted by farmers where your shift is confirmed
                  </p>
                </div>

                <Link
                  to="/bookings"
                  className="text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                >
                  View All Bookings →
                </Link>
              </div>

              {(summary?.upcoming_bookings || []).length === 0 ? (
                <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-xs text-stone-500 space-y-2">
                  <p>No upcoming booked shifts at the moment.</p>
                  <Link
                    to="/jobs/discover"
                    className="inline-block text-xs font-bold text-fresh-700 hover:underline"
                  >
                    Find and apply for open agricultural tasks →
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {(summary?.upcoming_bookings || []).map((booking) => (
                    <div
                      key={booking.id}
                      className="p-4 rounded-2xl border border-forest-100 bg-cream-50/60 hover:bg-cream-100 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-fresh-100 text-forest-800 px-2 py-0.5 rounded">
                            {booking.crop_type} • {booking.activity}
                          </span>
                          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                            {booking.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-forest-900">
                          {booking.job_title}
                        </h4>
                        <p className="text-xs text-stone-600 flex items-center gap-2">
                          <span>Farmer: <strong>{booking.farmer_name}</strong></span>
                          <span>•</span>
                          <span>Work Date: <strong>{booking.work_date}</strong></span>
                        </p>
                      </div>

                      <div className="text-right sm:self-center">
                        <strong className="text-base font-black text-forest-900 block">
                          ₹{booking.agreed_wage?.toLocaleString('en-IN')}
                        </strong>
                        <span className="text-[10px] text-stone-400 uppercase font-bold block">
                          {booking.wage_type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Submitted Applications */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-forest-900 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-forest-700" />
                    <span>Recent Applications</span>
                  </h3>
                  <p className="text-xs text-stone-500">
                    Latest agricultural jobs you applied for
                  </p>
                </div>

                <Link
                  to="/worker/applications"
                  className="text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                >
                  View All Applications →
                </Link>
              </div>

              {(summary?.my_applications || []).length === 0 ? (
                <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-xs text-stone-500 space-y-2">
                  <p>You haven't submitted any job applications yet.</p>
                  <Link
                    to="/jobs/discover"
                    className="inline-block px-4 py-2 bg-forest-800 text-white rounded-xl font-bold text-xs"
                  >
                    Discover Agricultural Work
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {(summary?.my_applications || []).map((app) => (
                    <div
                      key={app.id}
                      className="p-4 rounded-2xl border border-stone-200 bg-white hover:border-forest-200 transition-colors flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-800 bg-stone-100 px-2 py-0.5 rounded">
                            {app.crop_type}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            app.status === 'Accepted' ? 'bg-fresh-100 text-forest-800' :
                            app.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                            'bg-stone-100 text-stone-600'
                          }`}>
                            {app.status}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-forest-900">
                          {app.job_title}
                        </h4>
                        <p className="text-stone-500">
                          Farmer: {app.farmer_name} • Work Date: {app.work_date}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-forest-900 block">
                          ₹{app.expected_wage?.toLocaleString('en-IN')}
                        </span>
                        <Link
                          to={`/jobs/${app.job_id}`}
                          className="text-[11px] font-bold text-fresh-700 hover:underline"
                        >
                          View Job →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Column: Recent Notifications & Profile Summary (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Live Notifications Feed */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-forest-700" />
                  <span>Recent Activities & Invites</span>
                </h3>
                <span className="text-[10px] uppercase font-bold text-stone-400">
                  Live Notifications
                </span>
              </div>

              {(summary?.recent_activities || []).length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-400 italic">
                  No activity notifications yet. As farmers invite you or accept your applications, updates will appear here!
                </div>
              ) : (
                <div className="space-y-3">
                  {(summary?.recent_activities || []).map((notif) => (
                    <div
                      key={notif.id}
                      className="p-3.5 rounded-2xl bg-cream-50 border border-cream-200 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest-900">
                          {notif.title}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {new Date(notif.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short'
                          })}
                        </span>
                      </div>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Machinery Profile Quick Link Banner */}
            <div className="bg-gradient-to-br from-cream-200 to-cream-300 rounded-3xl p-6 border border-cream-400/60 space-y-3">
              <div className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-forest-700" />
                <h4 className="text-sm font-bold text-forest-900">
                  Equipment Operating Profile
                </h4>
              </div>
              <p className="text-xs text-stone-700 leading-relaxed">
                Ensure your tractor plowing, drone spraying, and combine harvester operating abilities are up to date. The AI Matching Engine ranks operators with certified equipment skills highest!
              </p>
              <div className="pt-1">
                <Link
                  to="/worker/profile"
                  className="inline-flex items-center gap-1 text-xs font-bold text-forest-800 hover:text-forest-900 underline"
                >
                  <span>Edit Skills & Machinery Profile</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

          </div>

        </div>
        )}

      </main>

      {/* Quick Application Modal from Recommended Jobs */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-forest-100">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-forest-900">
                  Apply for Recommended Job
                </h3>
                <p className="text-xs text-stone-500">
                  {applyModalJob.title} ({applyModalJob.crop_type})
                </p>
              </div>
              <button
                onClick={() => setApplyModalJob(null)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitApplication} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
                  Expected Wage (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="50"
                  step="25"
                  value={expectedWage}
                  onChange={(e) => setExpectedWage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm outline-hidden focus:border-forest-600"
                  required
                />
                <span className="text-[11px] text-stone-500 block mt-1">
                  Farmer's offered rate: ₹{applyModalJob.wage_per_worker} / {applyModalJob.wage_type}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
                  Experience Summary
                </label>
                <textarea
                  rows={2}
                  value={experienceSummary}
                  onChange={(e) => setExperienceSummary(e.target.value)}
                  placeholder="e.g. 3 years experience in paddy transplanting and tractor operation..."
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
                  Cover Note to Farmer
                </label>
                <textarea
                  rows={2}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="e.g. Available on specified work date, ready to report at 6:30 AM..."
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              {appModalError && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">
                  {appModalError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setApplyModalJob(null)}
                  disabled={submittingApp}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={submittingApp}
                >
                  Confirm & Submit Application
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default WorkerDashboard;
