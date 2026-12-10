import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  Wrench, 
  ShieldAlert, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  ChevronLeft, 
  Phone, 
  User, 
  Send,
  Sparkles,
  ArrowRight,
  Volume2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import Button from '../../components/common/Button';
import LanguageSelector from '../../components/common/LanguageSelector';

export const JobDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { t, speak } = useAccessibility();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Application form state
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [expectedWage, setExpectedWage] = useState('');
  const [experienceSummary, setExperienceSummary] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [quickApplying, setQuickApplying] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchJobAndApplicationStatus = async () => {
      try {
        setLoading(true);
        setError('');
        const jobData = await api.getJobDetails(id);
        setJob(jobData);
        setExpectedWage(jobData.wage_per_worker || 500);

        // If user is a worker, check if already applied
        if (user && user.role === 'worker') {
          try {
            const apps = await api.getWorkerApplications();
            const matchingApp = apps.find((a) => a.job_id === parseInt(id));
            if (matchingApp) {
              setExistingApplication(matchingApp);
            }
          } catch (e) {
            console.error('Could not check worker application status:', e);
          }
        }
      } catch (err) {
        console.error('Failed to load job details:', err);
        setError(err.message || 'Job not found or unavailable.');
      } finally {
        setLoading(false);
      }
    };

    fetchJobAndApplicationStatus();
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');

    if (!expectedWage || parseFloat(expectedWage) <= 0) {
      setError('Please provide a valid expected wage.');
      return;
    }

    try {
      setSubmitting(true);
      const appData = {
        job_id: parseInt(id),
        expected_wage: parseFloat(expectedWage),
        experience_summary: experienceSummary.trim() || undefined,
        cover_note: coverNote.trim() || undefined
      };

      const handleQuickApply = async () => {
        const wage = Number(job?.wage_per_worker);
        if (!Number.isFinite(wage) || wage <= 0) {
          setError(t('applicationFailure'));
          return;
        }

        try {
          setQuickApplying(true);
          setError('');
          const application = await api.applyForJob({
            job_id: Number(id),
            expected_wage: wage
          });
          setExistingApplication(application);
          setSuccessMessage(t('applicationSuccess'));
          speak(t('applicationSuccess'));
        } catch (err) {
          setError(`${t('applicationFailure')} ${err.message || ''}`.trim());
        } finally {
          setQuickApplying(false);
        }
      };

      const result = await api.applyForJob(appData);
      setExistingApplication(result);
      setShowApplyModal(false);
      setSuccessMessage(t('applicationSuccess'));
      speak(t('applicationSuccess'));
    } catch (err) {
      setError(err.message || 'Failed to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-bold text-forest-900">Loading agricultural task specifications...</p>
        </div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center space-y-4 border border-forest-100 shadow-soft">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-lg font-bold text-forest-900">Unable to Load Job</h2>
          <p className="text-xs text-stone-600">{error}</p>
          <Link
            to="/jobs/discover"
            className="inline-block px-4 py-2 bg-forest-800 text-white rounded-xl text-xs font-bold"
          >
            ← Back to Job Discovery
          </Link>
        </div>
      </div>
    );
  }

  const vacancies = Math.max(0, (job.workers_required || 0) - (job.workers_hired || 0));
  const isFilled = vacancies <= 0;

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">
      
      {/* Top Header */}
      <header className="bg-white border-b border-forest-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link to="/jobs/discover" className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-forest-900">
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Job Discovery</span>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSelector />
            <span className="text-[10px] font-mono font-bold bg-forest-50 text-forest-800 border border-forest-200 px-2.5 py-1 rounded-md">
              #JOB-{String(job.id).padStart(4, '0')}
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Success Message Banner */}
        {successMessage && (
          <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-900 text-xs sm:text-sm flex items-center gap-2.5 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-5 h-5 text-fresh-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
        )}

        {/* Header Job Title Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-100 shadow-soft space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider bg-fresh-50 border border-fresh-200 text-forest-800 px-3 py-1 rounded-full flex items-center gap-1.5">
                <Sprout className="w-3.5 h-3.5 text-fresh-600" />
                {job.crop_type} • {job.activity}
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                job.status === 'Active' ? 'bg-fresh-100 text-forest-800 border-fresh-300' :
                job.status === 'In Progress' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                'bg-stone-100 text-stone-700 border-stone-300'
              }`}>
                {job.status}
              </span>
            </div>

            {/* Application Status Badge if already applied */}
            {existingApplication && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black bg-amber-50 border border-amber-300 text-amber-800">
                <CheckCircle2 className="w-4 h-4 text-amber-600" />
                <span>Application Submitted: {existingApplication.status}</span>
              </div>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-forest-900 tracking-tight">
              {job.title}
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-fresh-600" />
              <span>{job.work_location}</span>
            </p>
            <button
              type="button"
              onClick={() => speak([
                job.title,
                job.description,
                job.field_condition && `${t('fieldCondition')}: ${job.field_condition}`,
                job.scope_of_work && `${t('scopeOfWork')}: ${job.scope_of_work}`,
                job.expected_age && `${t('expectedAge')}: ${job.expected_age}`,
                job.expected_deliverables && `${t('expectedDeliverables')}: ${job.expected_deliverables}`,
                job.amenities_provisions && `${t('amenities')}: ${job.amenities_provisions}`,
                `${t('location')}: ${job.work_location}`,
                `${t('wage')}: ${job.wage_per_worker} ${job.wage_type}`,
                job.duration && `${t('duration')}: ${job.duration}`
              ].filter(Boolean).join('. '))}
              className="mt-4 min-h-12 inline-flex items-center gap-2 rounded-xl bg-forest-50 px-4 py-2 text-sm font-bold text-forest-800 hover:bg-forest-100 focus:outline-none focus:ring-2 focus:ring-fresh-500"
            >
              <Volume2 className="w-5 h-5" aria-hidden="true" />
              {t('listen')}
            </button>
          </div>

          {/* Vacancy Progress */}
          <div className="bg-cream-100 rounded-2xl p-4 border border-forest-100 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-forest-900">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-forest-700" />
                Crew Vacancies
              </span>
              <span>
                {job.workers_hired || 0} / {job.workers_required} Workers Hired
                <span className={`ml-2 ${vacancies > 0 ? 'text-amber-600 font-black' : 'text-stone-400'}`}>
                  ({vacancies} {vacancies === 1 ? 'vacancy' : 'vacancies'} open)
                </span>
              </span>
            </div>
            <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden">
              <div 
                className="bg-fresh-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.round(((job.workers_hired || 0) / job.workers_required) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2-Column Split: Job Details & Application Action */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Specifications (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Description */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900">
                Detailed Scope of Work
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {(job.field_condition || job.scope_of_work || job.expected_age || job.expected_deliverables || job.amenities_provisions) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ['Field Condition', job.field_condition],
                  ['Scope of Work', job.scope_of_work],
                  ['Expected Age', job.expected_age],
                  ['Expected Deliverables', job.expected_deliverables],
                  ['Amenities & Provisions', job.amenities_provisions]
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label} className="bg-white rounded-2xl p-4 border border-forest-100 space-y-1">
                    <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-500">{label}</h3>
                    <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-line">{value}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Schedule & Location Card */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900">
                Work Schedule & Land Parcel
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                  <span className="text-stone-400 block text-[10px] font-bold uppercase">Work Date</span>
                  <strong className="text-forest-900 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5 text-forest-600" />
                    {job.work_date}
                  </strong>
                </div>

                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                  <span className="text-stone-400 block text-[10px] font-bold uppercase">Start Time</span>
                  <strong className="text-forest-900 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-forest-600" />
                    {job.start_time}
                  </strong>
                </div>

                <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
                  <span className="text-stone-400 block text-[10px] font-bold uppercase">Task Duration</span>
                  <strong className="text-forest-900 block mt-0.5">
                    {job.duration}
                  </strong>
                </div>
              </div>

              <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 text-xs text-stone-700 space-y-1">
                <span className="text-[10px] font-bold uppercase text-stone-400 block">Work Location / Landmark:</span>
                <span className="font-semibold text-forest-900">{job.work_location}</span>
              </div>
              {job.posting_date && (
                <div className="text-[11px] text-stone-500">
                  Posted {new Date(job.posting_date).toLocaleDateString('en-IN')}
                </div>
              )}
            </div>

            {/* Skills & Experience */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900">
                  Skills & Experience Required
                </h3>
                <span className="text-xs text-stone-500 font-medium">
                  Min. Experience: <strong>{job.required_experience_years || 0} years</strong>
                </span>
              </div>

              {job.required_skills && job.required_skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {job.required_skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="bg-fresh-50 border border-fresh-200 text-fresh-900 text-xs px-3 py-1 rounded-xl font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-400 italic">No specific skill certification required.</p>
              )}
            </div>

            {/* Equipment & Arrangement */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-forest-700" />
                  Equipment & Machinery Requirements
                </h3>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-forest-100 text-forest-800">
                  {job.equipment_arrangement}
                </span>
              </div>

              {job.required_equipment && job.required_equipment.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {job.required_equipment.map((eq, idx) => (
                    <span
                      key={idx}
                      className="bg-stone-100 border border-stone-200 text-stone-800 text-xs px-3 py-1 rounded-xl font-medium"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-stone-400 italic">Standard manual hand tools provided by farm.</p>
              )}
            </div>

            {/* Special & Safety Instructions */}
            {(job.special_requirements || job.safety_requirements) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {job.special_requirements && (
                  <div className="bg-amber-50/70 border border-amber-200 p-4 rounded-2xl space-y-1">
                    <strong className="text-amber-900 font-bold flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-amber-700" /> Special Requirements
                    </strong>
                    <p className="text-amber-800 text-xs leading-relaxed">
                      {job.special_requirements}
                    </p>
                  </div>
                )}

                {job.safety_requirements && (
                  <div className="bg-red-50/70 border border-red-200 p-4 rounded-2xl space-y-1">
                    <strong className="text-red-900 font-bold flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-red-700" /> Safety Protocols
                    </strong>
                    <p className="text-red-800 text-xs leading-relaxed">
                      {job.safety_requirements}
                    </p>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Sidebar Action & Farmer Profile Card (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Compensation & Apply Card */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-card space-y-5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Workforce Compensation
              </span>

              <div>
                <div className="text-3xl font-black text-forest-900">
                  ₹{job.wage_per_worker?.toLocaleString('en-IN')}
                  <span className="text-xs font-normal text-stone-500 ml-1">/ {job.wage_type}</span>
                </div>
                <span className="text-xs text-fresh-700 font-semibold block mt-1">
                  Verified Escrow Protection Available
                </span>
              </div>

              <div className="pt-2 border-t border-stone-100">
                {existingApplication ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2">
                    <span className="text-xs font-bold text-amber-900 block">
                      Application Status: {existingApplication.status}
                    </span>
                    <p className="text-[11px] text-amber-700">
                      Applied with expected wage: ₹{existingApplication.expected_wage?.toLocaleString('en-IN')}
                    </p>
                    <Link
                      to="/worker/applications"
                      className="inline-block text-xs font-bold text-amber-900 underline mt-1"
                    >
                      View in My Applications →
                    </Link>
                  </div>
                ) : isFilled ? (
                  <div className="p-4 rounded-2xl bg-stone-100 text-center text-xs font-bold text-stone-500">
                    All crew positions for this task have been filled.
                  </div>
                ) : user?.role === 'worker' ? (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={handleQuickApply}
                      disabled={quickApplying}
                      className="w-full min-h-14 py-3.5 bg-fresh-600 hover:bg-fresh-700 text-white rounded-2xl font-black text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <Send className="w-5 h-5" />
                      <span>{quickApplying ? t('applying') : t('applyNow')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowApplyModal(true)}
                      disabled={quickApplying}
                      className="w-full min-h-12 py-3 border border-forest-200 text-forest-800 rounded-2xl font-bold text-sm hover:bg-forest-50"
                    >
                      Add application details
                    </button>
                  </div>
                ) : user?.role === 'farmer' ? (
                  <div className="p-3 bg-stone-50 rounded-2xl text-center text-xs text-stone-500">
                    Logged in as Farmer. Workers can apply to this job posting.
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="w-full py-3 bg-forest-800 hover:bg-forest-900 text-white rounded-2xl font-bold text-xs text-center block shadow-xs transition-colors"
                  >
                    Log In as Worker to Apply
                  </Link>
                )}
              </div>
            </div>

            {/* Farmer Profile Card */}
            <div className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Farmer & Farm Host
              </span>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-forest-100 flex items-center justify-center text-forest-800 font-black text-base border border-forest-200">
                  {job.farmer_name?.charAt(0) || 'F'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-forest-900">
                    {job.farmer_name}
                  </h4>
                  <p className="text-xs text-stone-500">
                    {job.farmer_village}, {job.farmer_district}
                  </p>
                </div>
              </div>

              <div className="pt-2 text-xs text-stone-600 space-y-1.5 border-t border-stone-100">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-fresh-600" />
                  <span>Verified Land Producer</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>Direct Contact upon Application Acceptance</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Apply Now Modal Form */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-forest-100">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="text-lg font-bold text-forest-900">
                  Submit Agricultural Application
                </h3>
                <p className="text-xs text-stone-500">
                  {job.title} ({job.crop_type})
                </p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="p-1 text-stone-400 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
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
                  Farmer's offered rate: ₹{job.wage_per_worker} / {job.wage_type}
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
                  placeholder="e.g. 3 years experience in sugarcane knife harvesting and tractor loading in Mandya region..."
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
                  Cover Note / Message to Farmer
                </label>
                <textarea
                  rows={2}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="e.g. Ready to report on time at 6:30 AM with personal hand sickles and sun protection..."
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs">
                  {error}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowApplyModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  loading={submitting}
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

export default JobDetailsPage;
