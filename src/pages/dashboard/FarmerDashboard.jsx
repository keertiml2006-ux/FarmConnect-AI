import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Sprout,
  Users,
  Briefcase,
  ClipboardList,
  Calendar,
  MapPin,
  DollarSign,
  PlusCircle,
  Clock,
  User,
  LogOut,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Filter,
  Trash2,
  Edit3,
  Eye,
  RefreshCw,
  Layers,
  ShieldCheck,
  Activity,
  XCircle,
  Plus,
  Sparkles,
  Bell,
  Settings,
  Search,
  Menu,
  X,
  ChevronDown,
  Check,
  Send,
  Phone,
  ArrowRight,
  TrendingUp,
  Award,
  Sliders
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import Button from '../../components/common/Button';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import LanguageSelector from '../../components/common/LanguageSelector';
import OverflowMenu from '../../components/common/OverflowMenu';
import JobPostingModal from '../../components/jobs/JobPostingModal';
import JobDetailsModal from '../../components/jobs/JobDetailsModal';
import AIMatchingModal from '../../components/matching/AIMatchingModal';
import WorkerProfilePreviewModal from '../../components/matching/WorkerProfilePreviewModal';
import FarmerAttendanceManager from '../../components/attendance/FarmerAttendanceManager';
import FarmerPaymentManager from '../../components/payments/FarmerPaymentManager';

export const FarmerDashboard = () => {
  const { user, logout } = useAuth();
  const { t } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation state: 'dashboard' | 'my_jobs' | 'ai_matching' | 'applications' | 'bookings' | 'attendance' | 'payments'
  const [activeSection, setActiveSection] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core data states
  const [summary, setSummary] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Modals state
  const [isPostingModalOpen, setIsPostingModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToEdit, setJobToEdit] = useState(null);

  // AI Matching state
  const [isMatchingModalOpen, setIsMatchingModalOpen] = useState(false);
  const [matchingJob, setMatchingJob] = useState(null);
  const [previewWorker, setPreviewWorker] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [matchingCandidates, setMatchingCandidates] = useState([]);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [selectedMatchJobId, setSelectedMatchJobId] = useState('');

  // Notifications drawer & Settings modal
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Filters & search
  const [jobSearchQuery, setJobSearchQuery] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('ALL');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [appJobFilter, setAppJobFilter] = useState('ALL');

  // Application processing state
  const [processingAppId, setProcessingAppId] = useState(null);

  // Load all dashboard records from database
  const loadDashboardData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [summaryData, appsData, bookingsData, notifsData] = await Promise.all([
        api.getFarmerDashboardSummary(),
        api.getFarmerApplications().catch(() => []),
        api.getBookings().catch(() => []),
        api.getNotifications().catch(() => [])
      ]);

      setSummary(summaryData);
      setJobs(summaryData.jobs || []);
      setApplications(appsData || []);
      setBookings(bookingsData || []);
      setNotifications(notifsData || []);

      // If active job exists, default the AI match selection
      const activeJob = (summaryData.jobs || []).find(j => j.status === 'Active');
      if (activeJob && !selectedMatchJobId) {
        setSelectedMatchJobId(String(activeJob.id));
      }
    } catch (err) {
      console.error('Error fetching farmer dashboard summary:', err);
      setError(err.message || 'Unable to connect to agricultural database. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedMatchJobId]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Load candidates when user changes selected job in AI section
  useEffect(() => {
    if (activeSection === 'ai_matching' && selectedMatchJobId) {
      const fetchMatchCandidates = async () => {
        try {
          setLoadingCandidates(true);
          const res = await api.getMatchingCandidates(parseInt(selectedMatchJobId));
          setMatchingCandidates(res.candidates || []);
        } catch (e) {
          console.error('Failed to fetch AI candidates:', e);
        } finally {
          setLoadingCandidates(false);
        }
      };
      fetchMatchCandidates();
    }
  }, [activeSection, selectedMatchJobId]);

  const handleLogout = () => {
    logout();
    navigate('/register', { replace: true });
  };

  const handleOpenSettings = () => setIsSettingsModalOpen(true);

  // Job creation / edit
  const handleOpenPostModal = () => {
    setJobToEdit(null);
    setIsPostingModalOpen(true);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const section = params.get('section');
    const validSections = ['dashboard', 'my_jobs', 'ai_matching', 'applications', 'bookings', 'attendance', 'payments'];
    if (validSections.includes(section)) setActiveSection(section);
    if (params.get('action') === 'post-job') handleOpenPostModal();
    if (location.hash === '#notifications') setIsNotifDrawerOpen(true);
    if (location.hash === '#settings') setIsSettingsModalOpen(true);
  }, [location.hash, location.search]);

  const handleOpenEditModal = (job) => {
    setJobToEdit(job);
    setIsDetailsModalOpen(false);
    setIsPostingModalOpen(true);
  };

  const handleOpenDetailsModal = (job) => {
    setSelectedJob(job);
    setIsDetailsModalOpen(true);
  };

  const handleFindMatchingWorkers = (job) => {
    setMatchingJob(job);
    setIsDetailsModalOpen(false);
    setIsMatchingModalOpen(true);
  };

  const handleOpenWorkerPreview = (worker) => {
    setPreviewWorker(worker);
    setIsPreviewModalOpen(true);
  };

  const handleJobSaved = async (formData, jobId = null) => {
    if (jobId) {
      await api.updateJob(jobId, formData);
      setFeedbackMessage('Job posting updated successfully in the agricultural database.');
    } else {
      await api.createJob(formData);
      setFeedbackMessage('New agricultural job posting published successfully to verified workers.');
    }
    await loadDashboardData(true);
    setTimeout(() => setFeedbackMessage(''), 5000);
  };

  const handleCancelJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to cancel this job posting?')) return;
    try {
      await api.cancelJob(jobId);
      setFeedbackMessage('Job status updated to Cancelled.');
      setIsDetailsModalOpen(false);
      await loadDashboardData(true);
      setTimeout(() => setFeedbackMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to cancel job');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting from the database?')) return;
    try {
      await api.deleteJob(jobId);
      setFeedbackMessage('Job posting removed from database.');
      setIsDetailsModalOpen(false);
      await loadDashboardData(true);
      setTimeout(() => setFeedbackMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to delete job');
    }
  };

  // Applications accept / reject
  const handleAcceptApplication = async (appId) => {
    try {
      setProcessingAppId(appId);
      await api.acceptApplication(appId);
      setFeedbackMessage('Application accepted! Booking created and confirmed.');
      await loadDashboardData(true);
      setTimeout(() => setFeedbackMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to accept application.');
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleRejectApplication = async (appId) => {
    if (!window.confirm('Decline this worker application?')) return;
    try {
      setProcessingAppId(appId);
      await api.rejectApplication(appId);
      setFeedbackMessage('Application marked as rejected.');
      await loadDashboardData(true);
      setTimeout(() => setFeedbackMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to reject application.');
    } finally {
      setProcessingAppId(null);
    }
  };

  // Invite worker in AI section
  const handleInviteWorker = async (jobId, workerId, workerName) => {
    try {
      await api.inviteWorker(jobId, workerId);
      setFeedbackMessage(`Invitation sent to ${workerName} for this job.`);
      setTimeout(() => setFeedbackMessage(''), 5000);
    } catch (err) {
      alert(err.message || 'Failed to send invitation');
    }
  };

  // Notifications read
  const handleMarkNotifRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllNotifsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesFilter = jobStatusFilter === 'ALL' || job.status.toUpperCase() === jobStatusFilter;
    const query = jobSearchQuery.toLowerCase().trim();
    const matchesSearch = !query ||
      (job.title && job.title.toLowerCase().includes(query)) ||
      (job.crop_type && job.crop_type.toLowerCase().includes(query)) ||
      (job.activity && job.activity.toLowerCase().includes(query)) ||
      (job.work_location && job.work_location.toLowerCase().includes(query));
    return matchesFilter && matchesSearch;
  });

  // Filtered applications
  const filteredApplications = applications.filter((app) => {
    const matchesStatus = appStatusFilter === 'ALL' || app.status.toUpperCase() === appStatusFilter;
    const matchesJob = appJobFilter === 'ALL' || String(app.job_id) === appJobFilter;
    return matchesStatus && matchesJob;
  });

  const unreadNotifsCount = notifications.filter(n => !n.is_read).length;

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Active':
      case 'Confirmed':
      case 'Paid':
        return 'bg-fresh-100 text-forest-800 border-fresh-300';
      case 'In Progress':
      case 'Partially Paid':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Completed':
        return 'bg-stone-100 text-stone-700 border-stone-300';
      case 'Cancelled':
      case 'Rejected':
        return 'bg-red-100 text-red-700 border-red-300';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  const getMatchScoreBadge = (pct) => {
    if (pct >= 85) return 'bg-fresh-600 text-white';
    if (pct >= 70) return 'bg-fresh-500 text-white';
    if (pct >= 50) return 'bg-amber-500 text-white';
    return 'bg-stone-500 text-white';
  };

  // 12 Sidebar Navigation Options
  const sidebarNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Layers, isAction: false },
    { id: 'profile', label: 'My Profile', icon: User, isRoute: '/farmer/profile' },
    { id: 'post_job', label: 'Post Agricultural Job', icon: PlusCircle, isModal: true },
    { id: 'my_jobs', label: 'My Jobs', icon: Briefcase, count: jobs.length },
    { id: 'ai_matching', label: 'AI Recommended Workers', icon: Sparkles },
    { id: 'applications', label: 'Applications', icon: Users, count: summary?.pending_applications || 0, badgeColor: 'bg-amber-500' },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: bookings.length },
    { id: 'attendance', label: 'Attendance Management', icon: CheckCircle2 },
    { id: 'payments', label: 'Wage & Payments', icon: DollarSign },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifsCount, badgeColor: 'bg-red-500', isDrawer: true },
    { id: 'settings', label: 'Settings', icon: Settings, isSettings: true },
    { id: 'logout', label: 'Logout', icon: LogOut, isLogout: true }
  ];

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">

      {/* Top Header Bar */}
      <header className="bg-white border-b border-forest-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">

          <div className="flex items-center gap-3">
            {/* Mobile menu toggle */}
            <div className="hidden">
              <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-forest-800 hover:bg-forest-50 rounded-xl"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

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
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSelector />
            <button
              onClick={() => loadDashboardData(true)}
              disabled={refreshing}
              className="p-2 text-stone-600 hover:text-forest-700 hover:bg-forest-50 rounded-xl transition-colors"
              title="Refresh Dashboard Data"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
            </button>

            {/* Notifications Button */}
            <button
              onClick={() => setIsNotifDrawerOpen(true)}
              className="relative p-2 text-stone-600 hover:text-forest-700 hover:bg-forest-50 rounded-xl transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              )}
            </button>

            {/* Quick Post Job Action */}
            <button
              onClick={handleOpenPostModal}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-white bg-fresh-600 hover:bg-fresh-700 px-3.5 py-2 rounded-xl shadow-xs transition-all transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post Job</span>
            </button>

            {/* User Profile Pill */}
            <Link
              to="/farmer/profile"
              className="inline-flex items-center gap-2 text-xs font-bold text-forest-800 bg-forest-50 hover:bg-forest-100 px-3 py-1.5 rounded-xl border border-forest-200 transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-forest-700 text-white flex items-center justify-center text-[11px] font-black">
                {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'F'}
              </div>
              <span className="hidden md:inline truncate max-w-[120px]">
                {user?.full_name || 'Farmer'}
              </span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-stone-700 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline">{t('navLogout')}</span>
            </button>
          </div>

        </div>
      </header>

      <DashboardNavigation
        role="farmer"
        activeItem={activeSection}
        onNavigate={setActiveSection}
        onPostJob={handleOpenPostModal}
        onOpenNotifications={() => setIsNotifDrawerOpen(true)}
        onOpenSettings={handleOpenSettings}
        onLogout={handleLogout}
      />

      {/* Main Layout Container: Responsive Sidebar + Content Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-6 flex gap-6 relative">

        {/* SECTION 2: 12-OPTION SIDEBAR NAVIGATION */}
        <aside className="hidden">
          <div className="bg-white rounded-3xl p-4 border border-forest-100 shadow-soft space-y-1.5 sticky top-24">

            <div className="px-3 py-2 border-b border-stone-100 mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-400 block">
                Workforce Control Hub
              </span>
              <span className="text-xs font-bold text-forest-900 truncate block">
                {user?.village || 'Karnataka'} Division
              </span>
            </div>

            {sidebarNavItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeSection === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (item.isLogout) {
                      handleLogout();
                    } else if (item.isRoute) {
                      navigate(item.isRoute);
                    } else if (item.isModal) {
                      handleOpenPostModal();
                    } else if (item.isDrawer) {
                      setIsNotifDrawerOpen(true);
                    } else if (item.isSettings) {
                      setIsSettingsModalOpen(true);
                    } else {
                      setActiveSection(item.id);
                    }
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all text-left
                    ${isActive
                      ? 'bg-forest-800 text-white shadow-xs'
                      : item.isLogout
                        ? 'text-stone-500 hover:text-red-600 hover:bg-red-50'
                        : 'text-stone-700 hover:text-forest-900 hover:bg-forest-50'
                    }
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <IconComponent className={`w-4 h-4 ${isActive ? 'text-fresh-400' : 'text-stone-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${isActive
                        ? 'bg-white/20 text-white'
                        : item.badgeColor ? `${item.badgeColor} text-white` : 'bg-forest-100 text-forest-800'
                      }`}>
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Quick Profile Completion Pill in Sidebar */}
            <div className="pt-3 border-t border-stone-100 mt-3">
              <div className="p-3 rounded-2xl bg-cream-50 border border-forest-100/70 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-forest-900">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-fresh-600" />
                    <span>Profile Status</span>
                  </span>
                  <span className="text-fresh-700 font-extrabold">Verified</span>
                </div>
                <div className="w-full bg-stone-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-fresh-500 h-full w-[90%] rounded-full" />
                </div>
                <Link
                  to="/farmer/profile"
                  className="text-[10px] font-bold text-forest-800 hover:text-fresh-700 block text-right pt-0.5"
                >
                  Edit Farm Location →
                </Link>
              </div>
            </div>

          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 min-w-0 space-y-6">

          {/* Feedback & Error Banners */}
          {feedbackMessage && (
            <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-900 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs animate-fadeIn">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-fresh-600 shrink-0" />
                <span className="font-semibold">{feedbackMessage}</span>
              </div>
              <button onClick={() => setFeedbackMessage('')} className="text-stone-400 hover:text-stone-600 text-xs font-bold">
                Dismiss
              </button>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button onClick={() => loadDashboardData()} className="px-3 py-1 bg-red-100 hover:bg-red-200 rounded-lg text-xs font-bold text-red-800">
                Retry
              </button>
            </div>
          )}

          {/* =========================================================================
              VIEW 1: DASHBOARD OVERVIEW (With 8 Live Database Metrics)
             ========================================================================= */}
          {activeSection === 'dashboard' && (
            <div className="space-y-6">

              {/* Welcome Greeting Banner */}
              <div className="bg-gradient-to-r from-forest-800 via-forest-700 to-forest-800 rounded-3xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2 relative z-10">
                  <div className="inline-flex items-center gap-2 bg-forest-900/60 border border-forest-600/80 px-3 py-1 rounded-full text-xs font-semibold text-fresh-300">
                    <span className="w-2 h-2 rounded-full bg-fresh-400 animate-pulse" />
                    <span>Karnataka Agricultural Producer Network</span>
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                    {summary?.welcome_message || `Namaskara, ${user?.full_name || 'Farmer'}!`}
                  </h1>

                  <p className="text-xs sm:text-sm text-stone-200 flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-fresh-400 shrink-0" />
                    <span>
                      {user?.village || summary?.village || 'Pandavapura'}, {user?.district || summary?.district || 'Mandya'}, Karnataka
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 relative z-10">
                  <button
                    onClick={handleOpenPostModal}
                    className="min-h-12 bg-fresh-500 hover:bg-fresh-600 text-white font-black px-5 py-3 rounded-2xl text-sm sm:text-base transition-all shadow-md flex items-center gap-2"
                  >
                    <PlusCircle className="w-5 h-5" aria-hidden="true" />
                    <span>{t('navPostJob')}</span>
                  </button>

                  <button
                    onClick={() => setActiveSection('ai_matching')}
                    className="bg-white/10 hover:bg-white/20 text-white font-bold px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm transition-all border border-white/20 flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-fresh-300" />
                    <span>AI Matcher</span>
                  </button>
                </div>

                <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-5 pointer-events-none">
                  <Sprout className="w-96 h-96 text-white" />
                </div>
              </div>

              <section aria-label={t('navDashboard')} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: t('navMyJobs'), icon: Briefcase, onClick: () => setActiveSection('my_jobs') },
                  { label: t('navFindWorkers'), icon: Users, onClick: () => setActiveSection('ai_matching') },
                  { label: t('navApplications'), icon: ClipboardList, onClick: () => setActiveSection('applications') },
                  { label: t('navBookings'), icon: Calendar, onClick: () => setActiveSection('bookings') }
                ].map(({ label, icon: Icon, onClick }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={onClick}
                    className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-2xl border border-forest-100 bg-white p-4 text-center text-base font-extrabold text-forest-900 shadow-soft transition hover:border-fresh-400 hover:shadow-card focus:outline-none focus:ring-2 focus:ring-fresh-500"
                  >
                    <Icon className="h-7 w-7 text-forest-700" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </section>

              {/* SECTION 1: 8 LIVE DATABASE STATISTICS METRIC CARDS */}
              <details className="rounded-2xl border border-forest-100 bg-white p-4 shadow-soft">
                <summary className="cursor-pointer text-sm font-bold text-forest-900 focus:outline-none focus:ring-2 focus:ring-fresh-500">
                  Show farm activity totals
                </summary>
                <div className="pt-4">
                <div className="flex items-center justify-between pb-3">
                  <h3 className="text-sm font-black text-forest-900 uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-forest-700" />
                    <span>Agricultural Operations Telemetry</span>
                  </h3>
                  <span className="text-[11px] font-bold text-stone-400">
                    Live Database Records
                  </span>
                  </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {/* Card 1: Total Jobs Posted */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-200 transition-all">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Total Jobs Posted
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-forest-900">
                      {loading ? '-' : (summary?.total_jobs_posted ?? jobs.length)}
                    </div>
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <Briefcase className="w-3 h-3 text-forest-600" /> All-time listings
                    </span>
                  </div>

                  {/* Card 2: Active Jobs */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-200 transition-all">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Active Jobs
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-forest-900">
                      {loading ? '-' : (summary?.active_jobs ?? jobs.filter(j => j.status === 'Active').length)}
                    </div>
                    <span className="text-xs text-fresh-700 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-fresh-500 animate-ping" />
                      Broadcasting
                    </span>
                  </div>

                  {/* Card 3: Completed Jobs */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-200 transition-all">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Completed Jobs
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-forest-900">
                      {loading ? '-' : (summary?.completed_jobs ?? jobs.filter(j => j.status === 'Completed').length)}
                    </div>
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-forest-600" /> Finished harvest
                    </span>
                  </div>

                  {/* Card 4: Total Workers Hired */}
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-200 transition-all">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Workers Hired
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-forest-900">
                      {loading ? '-' : (summary?.workers_hired ?? 0)}
                    </div>
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <Users className="w-3 h-3 text-forest-600" /> Confirmed squad
                    </span>
                  </div>

                  {/* Card 5: Pending Applications */}
                  <div
                    onClick={() => setActiveSection('applications')}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-amber-300 hover:shadow-card cursor-pointer transition-all"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Pending Applications
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-amber-600">
                      {loading ? '-' : (summary?.pending_applications ?? applications.filter(a => a.status === 'Pending').length)}
                    </div>
                    <span className="text-xs text-amber-700 font-semibold flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Review applicants →
                    </span>
                  </div>

                  {/* Card 6: Upcoming Bookings */}
                  <div
                    onClick={() => setActiveSection('bookings')}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-300 hover:shadow-card cursor-pointer transition-all"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Upcoming Bookings
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-forest-900">
                      {loading ? '-' : (summary?.upcoming_bookings ?? bookings.length)}
                    </div>
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-forest-600" /> Scheduled shifts
                    </span>
                  </div>

                  {/* Card 7: Workers Present Today */}
                  <div
                    onClick={() => setActiveSection('attendance')}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-fresh-300 hover:shadow-card cursor-pointer transition-all"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Present Today
                    </span>
                    <div className="text-2xl sm:text-3xl font-black text-fresh-700">
                      {loading ? '-' : (summary?.workers_present_today ?? 0)}
                    </div>
                    <span className="text-xs text-fresh-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Attendance active
                    </span>
                  </div>

                  {/* Card 8: Total Wages Payable */}
                  <div
                    onClick={() => setActiveSection('payments')}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-forest-100 shadow-soft space-y-1 hover:border-forest-300 hover:shadow-card cursor-pointer transition-all"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Total Wages Payable
                    </span>
                    <div className="text-xl sm:text-2xl font-black text-forest-900 truncate">
                      {loading ? '-' : `₹${Number(summary?.total_wages_payable || 0).toLocaleString('en-IN')}`}
                    </div>
                    <span className="text-xs text-stone-500 font-medium flex items-center gap-1">
                      <DollarSign className="w-3 h-3 text-forest-600" /> View settlements →
                    </span>
                  </div>
                </div>
              </div>
              </details>

              {/* Two Column Section: Active Jobs Preview & Live Activity Audit Stream */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Active Jobs Highlights (8 cols) */}
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center justify-between pb-1">
                    <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-forest-700" />
                      <span>Recent Farm Job Postings</span>
                    </h3>
                    <button
                      onClick={() => setActiveSection('my_jobs')}
                      className="text-xs font-bold text-forest-800 hover:text-fresh-700 underline"
                    >
                      View All Jobs ({jobs.length}) →
                    </button>
                  </div>

                  {jobs.length === 0 ? (
                    <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-forest-200 shadow-soft space-y-3">
                      <Sprout className="w-10 h-10 text-fresh-600 mx-auto" />
                      <h4 className="text-sm font-bold text-forest-900">No Job Postings Yet</h4>
                      <p className="text-xs text-stone-500 max-w-sm mx-auto">
                        Post your farm requirements to find verified local tractor drivers, harvesters, and sprayers.
                      </p>
                      <button
                        onClick={handleOpenPostModal}
                        className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold"
                      >
                        Post Your First Job
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {jobs.slice(0, 3).map((job) => {
                        const vacancies = Math.max(0, (job.workers_required || 0) - (job.workers_hired || 0));
                        const pctFilled = job.workers_required > 0 ? Math.round(((job.workers_hired || 0) / job.workers_required) * 100) : 0;

                        return (
                          <div key={job.id} className="bg-white p-4 rounded-2xl border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-[10px] font-mono font-bold bg-forest-50 text-forest-800 px-2 py-0.5 rounded border border-forest-200">
                                    #JOB-{String(job.id).padStart(4, '0')}
                                  </span>
                                  <span className="text-[11px] font-bold text-forest-700 bg-fresh-50 border border-fresh-200 px-2 py-0.5 rounded-full">
                                    {job.crop_type} • {job.activity}
                                  </span>
                                </div>
                                <h4 className="text-sm sm:text-base font-bold text-forest-900">
                                  {job.title}
                                </h4>
                              </div>
                              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadgeStyle(job.status)}`}>
                                {job.status}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-stone-600 bg-cream-50 p-2.5 rounded-xl border border-forest-100/60">
                              <div>
                                <span className="text-stone-400 block text-[10px] font-bold uppercase">Wage</span>
                                <strong className="text-forest-900">₹{job.wage_per_worker?.toLocaleString('en-IN')} / {job.wage_type}</strong>
                              </div>
                              <div>
                                <span className="text-stone-400 block text-[10px] font-bold uppercase">Date</span>
                                <strong className="text-stone-800 truncate block">{job.work_date}</strong>
                              </div>
                              <div>
                                <span className="text-stone-400 block text-[10px] font-bold uppercase">Hired</span>
                                <strong className="text-forest-800">{job.workers_hired || 0} / {job.workers_required}</strong>
                              </div>
                              <div>
                                <span className="text-stone-400 block text-[10px] font-bold uppercase">Open</span>
                                <strong className="text-amber-700">{vacancies} open</strong>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-xs text-stone-500 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-stone-400" />
                                {job.work_location}
                              </span>
                              <div className="flex flex-wrap items-center justify-end gap-2">
                                {job.status === 'Active' && (
                                  <button
                                    onClick={() => handleFindMatchingWorkers(job)}
                                    className="min-h-11 px-3 py-2 bg-fresh-600 hover:bg-fresh-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-xs"
                                  >
                                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                                    <span>{t('navFindWorkers')}</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => handleOpenDetailsModal(job)}
                                  className="min-h-11 px-3 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-sm font-bold border border-forest-200"
                                >
                                  View details
                                </button>
                                <OverflowMenu
                                  label={t('navMore')}
                                  items={[
                                    { label: 'Edit job', icon: Edit3, onSelect: () => handleOpenEditModal(job) },
                                    ...(job.status === 'Active'
                                      ? [{ label: 'Cancel job', icon: XCircle, destructive: true, onSelect: () => handleCancelJob(job.id) }]
                                      : [])
                                  ]}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Live Activity Audit Feed (4 cols) */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="flex items-center justify-between pb-1">
                    <h3 className="text-base font-bold text-forest-900 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-forest-700" />
                      <span>Recent Activities</span>
                    </h3>
                    <span className="text-[10px] font-bold text-stone-400 uppercase">Live Log</span>
                  </div>

                  <div className="bg-white rounded-2xl p-4 border border-forest-100 shadow-soft space-y-3">
                    {(summary?.recent_activities || []).length === 0 ? (
                      <p className="text-xs text-stone-400 text-center py-6 italic">
                        No recent activities. Post a job to start seeing live updates!
                      </p>
                    ) : (
                      (summary?.recent_activities || []).slice(0, 6).map((activity) => (
                        <div key={activity.id} className="p-3 rounded-xl bg-cream-50 border border-cream-200 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-forest-900">{activity.action}</span>
                            <span className="text-[10px] text-stone-400">
                              {activity.created_at ? new Date(activity.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                          </div>
                          <p className="text-xs text-stone-600 leading-snug">{activity.details}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* =========================================================================
              VIEW 4: MY JOBS SECTION (Search, Filter, Full List & CRUD)
             ========================================================================= */}
          {activeSection === 'my_jobs' && (
            <div className="space-y-6">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                    <Briefcase className="w-6 h-6 text-forest-700" />
                    <span>My Agricultural Job Postings</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    Manage active labor requests, track vacancies, and coordinate agricultural teams
                  </p>
                </div>

                <button
                  onClick={handleOpenPostModal}
                  className="bg-fresh-600 hover:bg-fresh-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-xs transition-all self-start sm:self-auto"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Post New Job</span>
                </button>
              </div>

              {/* Search and Filters Bar */}
              <div className="bg-white p-4 rounded-2xl border border-forest-100 shadow-soft flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-80">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={jobSearchQuery}
                    onChange={(e) => setJobSearchQuery(e.target.value)}
                    placeholder="Search by title, crop, activity or village..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
                  {['ALL', 'ACTIVE', 'IN PROGRESS', 'COMPLETED', 'CANCELLED'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setJobStatusFilter(tab)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${jobStatusFilter === tab
                          ? 'bg-forest-800 text-white shadow-xs'
                          : 'text-stone-600 hover:bg-forest-50'
                        }`}
                    >
                      {tab === 'ALL' ? 'All Jobs' : tab.charAt(0) + tab.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Jobs Grid */}
              {loading ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-forest-100 shadow-soft">
                  <RefreshCw className="w-8 h-8 text-forest-700 animate-spin mx-auto mb-2" />
                  <p className="text-sm font-bold text-forest-900">Loading farm job records...</p>
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200 space-y-3">
                  <Briefcase className="w-10 h-10 text-stone-300 mx-auto" />
                  <h3 className="text-sm font-bold text-forest-900">No jobs match your search or filter</h3>
                  <p className="text-xs text-stone-500">Try adjusting your filters or search keywords.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredJobs.map((job) => {
                    const vacancies = Math.max(0, (job.workers_required || 0) - (job.workers_hired || 0));
                    const pctFilled = job.workers_required > 0 ? Math.round(((job.workers_hired || 0) / job.workers_required) * 100) : 0;

                    return (
                      <div key={job.id} className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-mono font-bold bg-forest-50 text-forest-800 border border-forest-200 px-2 py-0.5 rounded">
                                #JOB-{String(job.id).padStart(4, '0')}
                              </span>
                              <span className="text-[11px] font-bold text-forest-700 bg-fresh-50 border border-fresh-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <Sprout className="w-3 h-3 text-fresh-600" />
                                {job.crop_type} • {job.activity}
                              </span>
                            </div>
                            <h3 className="text-base sm:text-lg font-bold text-forest-900">{job.title}</h3>
                          </div>
                          <span className={`text-xs font-bold px-3 py-1 rounded-full border self-start ${getStatusBadgeStyle(job.status)}`}>
                            {job.status}
                          </span>
                        </div>

                        <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">{job.description}</p>

                        {/* Vacancy Progress Bar */}
                        <div className="bg-cream-50 p-3.5 rounded-xl border border-forest-100 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-forest-900 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-forest-700" />
                              Workforce Vacancy Tracker:
                            </span>
                            <span className="font-bold text-forest-800">
                              {job.workers_hired || 0} / {job.workers_required} Hired
                              <span className={`ml-2 font-black ${vacancies > 0 ? 'text-amber-600' : 'text-stone-400'}`}>
                                ({vacancies} {vacancies === 1 ? 'vacancy' : 'vacancies'} open)
                              </span>
                            </span>
                          </div>
                          <div className="w-full bg-stone-200 h-2 rounded-full overflow-hidden">
                            <div className="bg-fresh-600 h-full rounded-full transition-all" style={{ width: `${pctFilled}%` }} />
                          </div>
                        </div>

                        {/* Details grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-stone-600 pt-1 border-t border-stone-100">
                          <div>
                            <span className="text-stone-400 block text-[10px] font-bold uppercase">Wage</span>
                            <strong className="text-forest-900">₹{job.wage_per_worker?.toLocaleString('en-IN')} / {job.wage_type}</strong>
                          </div>
                          <div>
                            <span className="text-stone-400 block text-[10px] font-bold uppercase">Work Date</span>
                            <strong className="text-stone-800 truncate block">{job.work_date}</strong>
                          </div>
                          <div>
                            <span className="text-stone-400 block text-[10px] font-bold uppercase">Schedule</span>
                            <strong className="text-stone-800 truncate block">{job.start_time} ({job.duration})</strong>
                          </div>
                          <div>
                            <span className="text-stone-400 block text-[10px] font-bold uppercase">Equipment</span>
                            <strong className="text-stone-800 truncate block">{job.equipment_arrangement}</strong>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                          <span className="text-xs text-stone-500 flex items-center gap-1 truncate max-w-[200px] sm:max-w-none">
                            <MapPin className="w-3.5 h-3.5 text-stone-400" />
                            {job.work_location}
                          </span>

                          <div className="flex flex-wrap items-center justify-end gap-2">
                            {job.status === 'Active' && (
                              <button
                                onClick={() => handleFindMatchingWorkers(job)}
                                className="min-h-11 px-3 py-2 bg-fresh-600 hover:bg-fresh-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-xs"
                              >
                                <Sparkles className="w-4 h-4" aria-hidden="true" />
                                <span>{t('navFindWorkers')}</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleOpenDetailsModal(job)}
                              className="min-h-11 px-3 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-sm font-bold border border-forest-200"
                            >
                              <Eye className="w-4 h-4 inline mr-1.5" aria-hidden="true" />
                              View details
                            </button>
                            <OverflowMenu
                              label={t('navMore')}
                              items={[
                                { label: 'Edit job', icon: Edit3, onSelect: () => handleOpenEditModal(job) },
                                ...(job.status === 'Active'
                                  ? [{ label: 'Cancel job', icon: XCircle, destructive: true, onSelect: () => handleCancelJob(job.id) }]
                                  : [])
                              ]}
                            />
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              VIEW 5: AI RECOMMENDED WORKERS SECTION (Phase 6 AI Matching Integration)
             ========================================================================= */}
          {activeSection === 'ai_matching' && (
            <div className="space-y-6">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                    <Sparkles className="w-6 h-6 text-fresh-600" />
                    <span>AI-Based Agricultural Worker Matching</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    Objective 7-factor ranking: Skills (25%), Location Proximity (20%), Experience (15%), Availability (15%), Wage (10%), Machinery (10%), Crop history (5%)
                  </p>
                </div>
              </div>

              {/* Job Selector for Matching */}
              <div className="bg-white p-5 rounded-3xl border border-forest-100 shadow-soft space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                  Select Active Farm Job to Match Candidates:
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <select
                    value={selectedMatchJobId}
                    onChange={(e) => setSelectedMatchJobId(e.target.value)}
                    className="w-full sm:w-96 px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-bold text-forest-900 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    <option value="">-- Select an active job --</option>
                    {jobs.filter(j => j.status === 'Active').map(j => (
                      <option key={j.id} value={j.id}>
                        #JOB-{String(j.id).padStart(4, '0')} - {j.title} ({j.crop_type})
                      </option>
                    ))}
                  </select>

                  {selectedMatchJobId && (
                    <span className="text-xs text-fresh-700 font-bold bg-fresh-50 px-3 py-2 rounded-xl border border-fresh-200">
                      ✓ Ready for 7-parameter matching
                    </span>
                  )}
                </div>
              </div>

              {/* Candidates Grid */}
              {loadingCandidates ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-forest-100 shadow-soft">
                  <RefreshCw className="w-8 h-8 text-forest-700 animate-spin mx-auto mb-2" />
                  <p className="text-sm font-bold text-forest-900">Running AI Matching Model across registered Karnataka workers...</p>
                </div>
              ) : !selectedMatchJobId ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200">
                  <Sparkles className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                  <p className="text-xs text-stone-500">Please select an active agricultural job above to see AI recommendations.</p>
                </div>
              ) : matchingCandidates.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200 space-y-2">
                  <Users className="w-10 h-10 text-stone-300 mx-auto mb-1" />
                  <h4 className="text-sm font-bold text-forest-900">No Matching Candidates Found</h4>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    No workers currently match the location, schedule, or equipment requirements of this job.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {matchingCandidates.map((candidate) => (
                    <div key={candidate.worker_id} className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4">

                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-forest-700 text-white flex items-center justify-center text-lg font-black shrink-0">
                            {candidate.worker_name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-forest-900">{candidate.worker_name}</h3>
                              {candidate.is_crew_leader && (
                                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full border border-amber-300">
                                  Crew Leader ({candidate.crew_size} workers)
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-stone-400" />
                              <span>{candidate.village}, {candidate.district}</span>
                              <span>•</span>
                              <strong className="text-forest-800">{candidate.distance_km} km away</strong>
                            </p>
                          </div>
                        </div>

                        {/* Match Score Badge */}
                        <div className={`px-4 py-1.5 rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1.5 self-start shadow-xs ${getMatchScoreBadge(candidate.matching_percentage)}`}>
                          <Sparkles className="w-4 h-4" />
                          <span>{candidate.matching_percentage}% Match Score</span>
                        </div>
                      </div>

                      {/* 7-Factor Radar Breakdown */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-stone-600 bg-cream-50 p-3 rounded-xl border border-forest-100">
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Experience</span>
                          <strong className="text-stone-800">{candidate.years_of_experience} Years</strong>
                        </div>
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Expected Wage</span>
                          <strong className="text-stone-800">₹{candidate.expected_wage_num || 0}/Day</strong>
                        </div>
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Availability</span>
                          <strong className={candidate.is_available ? 'text-fresh-700' : 'text-stone-400'}>
                            {candidate.is_available ? '✓ Available' : 'Busy'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Machinery Skills</span>
                          <strong className="text-stone-800">{candidate.equipment_operating?.length || 0} Equipped</strong>
                        </div>
                      </div>

                      {/* Match Reasons */}
                      {candidate.match_reasons && candidate.match_reasons.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase tracking-wider text-forest-800 block">
                            AI Evaluation Highlights:
                          </span>
                          <ul className="text-xs text-stone-600 space-y-0.5">
                            {candidate.match_reasons.map((r, i) => (
                              <li key={i} className="flex items-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-fresh-600 shrink-0" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                        <button
                          onClick={() => handleOpenWorkerPreview(candidate)}
                          className="px-3 py-1.5 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-lg text-xs font-bold border border-forest-200 transition-colors"
                        >
                          View Full Profile
                        </button>
                        <button
                          onClick={() => handleInviteWorker(parseInt(selectedMatchJobId), candidate.worker_id, candidate.worker_name)}
                          className="px-3.5 py-1.5 bg-fresh-600 hover:bg-fresh-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Invite Worker</span>
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              VIEW 6: APPLICATION MANAGEMENT SECTION (Phase 5 Application Integration)
             ========================================================================= */}
          {activeSection === 'applications' && (
            <div className="space-y-6">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                    <Users className="w-6 h-6 text-forest-700" />
                    <span>Worker Applications Management</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    Review incoming worker proposals, verify qualifications, and confirm workforce bookings
                  </p>
                </div>
              </div>

              {/* Applications Filter Bar */}
              <div className="bg-white p-4 rounded-2xl border border-forest-100 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-stone-500">Filter by Status:</span>
                  <div className="flex items-center gap-1">
                    {['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setAppStatusFilter(st)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${appStatusFilter === st
                            ? 'bg-forest-800 text-white shadow-xs'
                            : 'text-stone-600 hover:bg-forest-50'
                          }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <span className="text-xs font-bold text-stone-500">Job:</span>
                  <select
                    value={appJobFilter}
                    onChange={(e) => setAppJobFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-bold bg-stone-50"
                  >
                    <option value="ALL">All Jobs</option>
                    {jobs.map(j => (
                      <option key={j.id} value={String(j.id)}>{j.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Applications List */}
              {loading ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-forest-100">
                  <RefreshCw className="w-8 h-8 text-forest-700 animate-spin mx-auto mb-2" />
                  <p className="text-sm font-bold text-forest-900">Loading worker applications...</p>
                </div>
              ) : filteredApplications.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200 space-y-2">
                  <Users className="w-10 h-10 text-stone-300 mx-auto" />
                  <h4 className="text-sm font-bold text-forest-900">No applications match the current filter</h4>
                  <p className="text-xs text-stone-500">When workers apply for your posted jobs, they will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredApplications.map((app) => (
                    <div key={app.id} className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-4">

                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-forest-700 text-white flex items-center justify-center text-base font-black shrink-0">
                            {app.worker_name ? app.worker_name.charAt(0) : 'W'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-bold text-forest-900">{app.worker_name}</h3>
                              <span className="text-[10px] font-mono text-stone-400">#APP-{app.id}</span>
                            </div>
                            <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                              <MapPin className="w-3.5 h-3.5 text-stone-400" />
                              <span>{app.worker_village || 'Karnataka'}, {app.worker_district || ''}</span>
                              <span>•</span>
                              <span>Mobile: <strong>{app.worker_mobile}</strong></span>
                            </p>
                          </div>
                        </div>

                        <span className={`text-xs font-bold px-3 py-1 rounded-full border self-start ${getStatusBadgeStyle(app.status)}`}>
                          {app.status}
                        </span>
                      </div>

                      {/* Job applied for */}
                      <div className="bg-cream-50 p-3 rounded-xl border border-forest-100/70 text-xs text-stone-700 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-forest-900">Applied for: {app.job_title}</span>
                          <span className="text-stone-500">Expected: <strong>₹{app.expected_wage || 0}</strong></span>
                        </div>
                        {app.cover_note && (
                          <p className="text-stone-600 italic pt-1">"{app.cover_note}"</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                        <span className="text-[11px] text-stone-400">
                          Submitted on: {new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>

                        {app.status === 'Pending' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleRejectApplication(app.id)}
                              disabled={processingAppId === app.id}
                              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold border border-red-200 transition-colors"
                            >
                              Decline
                            </button>
                            <button
                              onClick={() => handleAcceptApplication(app.id)}
                              disabled={processingAppId === app.id}
                              className="px-4 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                            >
                              {processingAppId === app.id ? 'Confirming...' : 'Accept & Book'}
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              VIEW 7: BOOKING MANAGEMENT SECTION (Confirmed Farm Crew)
             ========================================================================= */}
          {activeSection === 'bookings' && (
            <div className="space-y-6">

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-stone-200">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                    <Calendar className="w-6 h-6 text-forest-700" />
                    <span>Confirmed Workforce Bookings</span>
                  </h2>
                  <p className="text-xs text-stone-500">
                    Track confirmed farm shifts, worker assignments, agreed compensation rates, and contact details
                  </p>
                </div>
              </div>

              {bookings.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-stone-200 space-y-2">
                  <Calendar className="w-10 h-10 text-stone-300 mx-auto" />
                  <h4 className="text-sm font-bold text-forest-900">No Confirmed Bookings Yet</h4>
                  <p className="text-xs text-stone-500">Accept pending applications to confirm worker bookings.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="bg-white rounded-2xl p-5 border border-forest-100 shadow-soft hover:shadow-card transition-all space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-mono font-bold bg-forest-50 text-forest-800 px-2 py-0.5 rounded border border-forest-200">
                              #BOOKING-{booking.id}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeStyle(booking.status)}`}>
                              {booking.status}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-forest-900">{booking.worker_name}</h4>
                          <p className="text-xs text-stone-500 flex items-center gap-2 mt-0.5">
                            <Phone className="w-3.5 h-3.5 text-stone-400" />
                            <span>{booking.worker_mobile}</span>
                            <span>•</span>
                            <MapPin className="w-3.5 h-3.5 text-stone-400" />
                            <span>{booking.work_location}</span>
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="text-xs text-stone-400 block font-bold uppercase">Agreed Rate</span>
                          <strong className="text-base font-black text-forest-900">
                            ₹{Number(booking.agreed_wage || 0).toLocaleString('en-IN')} / {booking.wage_type}
                          </strong>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-stone-600 bg-cream-50 p-2.5 rounded-xl border border-forest-100">
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Work Date</span>
                          <strong className="text-stone-800">{booking.work_date}</strong>
                        </div>
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Duration</span>
                          <strong className="text-stone-800">{booking.duration}</strong>
                        </div>
                        <div>
                          <span className="text-stone-400 block text-[10px] font-bold uppercase">Assigned Task</span>
                          <strong className="text-forest-900 truncate block">{booking.job_title}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* =========================================================================
              VIEW 8: ATTENDANCE MANAGEMENT (Phase 7 Attendance Integration)
             ========================================================================= */}
          {activeSection === 'attendance' && (
            <div className="space-y-4">
              <div className="pb-2 border-b border-stone-200">
                <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-forest-700" />
                  <span>Worker Attendance Management</span>
                </h2>
                <p className="text-xs text-stone-500">
                  Track daily field attendance, mark Present/Absent, and audit worker reporting records
                </p>
              </div>

              <FarmerAttendanceManager />
            </div>
          )}

          {/* =========================================================================
              VIEW 9: WAGE & PAYMENT MANAGEMENT (Phase 8 Wage Integration)
             ========================================================================= */}
          {activeSection === 'payments' && (
            <div className="space-y-4">
              <div className="pb-2 border-b border-stone-200">
                <h2 className="text-xl sm:text-2xl font-black text-forest-900 flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-forest-700" />
                  <span>Wage & Payment Management</span>
                </h2>
                <p className="text-xs text-stone-500">
                  Calculate attendance-based wages, record UPI/cash settlements, and review payout histories
                </p>
              </div>

              <FarmerPaymentManager />
            </div>
          )}

        </main>
      </div>

      {/* =========================================================================
          NOTIFICATIONS SLIDE-OVER DRAWER (Sidebar Item 10)
         ========================================================================= */}
      {isNotifDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slideLeft">

            <div className="p-4 border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-forest-900 text-sm">Notifications & Operational Alerts</h3>
                {unreadNotifsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-black">
                    {unreadNotifsCount} New
                  </span>
                )}
              </div>
              <button onClick={() => setIsNotifDrawerOpen(false)} className="p-1 rounded-lg hover:bg-stone-100">
                <X className="w-5 h-5 text-stone-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {notifications.length === 0 ? (
                <div className="py-16 text-center text-xs text-stone-400 space-y-2">
                  <Bell className="w-8 h-8 text-stone-300 mx-auto" />
                  <p>No notifications recorded yet.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleMarkNotifRead(n.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer space-y-1 ${n.is_read
                        ? 'bg-white border-stone-100 text-stone-600'
                        : 'bg-cream-50 border-forest-200 text-forest-900 shadow-xs'
                      }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{n.title}</span>
                      <span className="text-[10px] text-stone-400">
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 leading-snug">{n.message}</p>
                  </div>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="p-3 border-t border-stone-100 text-center">
                <button
                  onClick={handleMarkAllNotifsRead}
                  className="text-xs font-bold text-forest-700 hover:text-fresh-600"
                >
                  Mark All as Read
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* =========================================================================
          FARM SETTINGS MODAL (Sidebar Item 11)
         ========================================================================= */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-forest-100 shadow-2xl space-y-5">

            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-forest-900 text-base">Farm & Matching Settings</h3>
              </div>
              <button onClick={() => setIsSettingsModalOpen(false)} className="p-1 text-stone-400 hover:text-stone-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
              <div>
                <label className="font-bold text-stone-600 uppercase tracking-wider block mb-1">
                  Primary Farming District
                </label>
                <input
                  type="text"
                  disabled
                  value={`${user?.village || 'Pandavapura'}, ${user?.district || 'Mandya'}, Karnataka`}
                  className="w-full px-3 py-2 rounded-xl bg-stone-50 border border-stone-200 font-semibold"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-cream-50 border border-forest-100">
                <div>
                  <span className="font-bold text-forest-900 block">AI Smart Match Alerts</span>
                  <span className="text-[11px] text-stone-500">Notify when top-tier operators enter availability</span>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600" />
              </div>

              <div className="flex items-center justify-between p-3 rounded-2xl bg-cream-50 border border-forest-100">
                <div>
                  <span className="font-bold text-forest-900 block">SMS Dispatch Alerts</span>
                  <span className="text-[11px] text-stone-500">Receive shift updates via mobile SMS</span>
                </div>
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600" />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setIsSettingsModalOpen(false)}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold"
              >
                Save Preferences
              </button>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          MODALS INTEGRATION (Job Posting, Job Details, AI Matching, Worker Preview)
         ========================================================================= */}
      <JobPostingModal
        isOpen={isPostingModalOpen}
        onClose={() => setIsPostingModalOpen(false)}
        onJobSaved={handleJobSaved}
        jobToEdit={jobToEdit}
      />

      <JobDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        job={selectedJob}
        onEdit={(job) => handleOpenEditModal(job)}
        onCancel={handleCancelJob}
        onDelete={handleDeleteJob}
        onFindMatchingWorkers={handleFindMatchingWorkers}
      />

      <AIMatchingModal
        isOpen={isMatchingModalOpen}
        onClose={() => setIsMatchingModalOpen(false)}
        job={matchingJob}
        onOpenCandidateProfile={handleOpenWorkerPreview}
      />

      <WorkerProfilePreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        worker={previewWorker}
      />

    </div>
  );
};

export default FarmerDashboard;
