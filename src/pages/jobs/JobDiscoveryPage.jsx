import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Wrench, 
  Search, 
  Filter, 
  RotateCcw, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  ChevronRight, 
  AlertCircle,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';
import Button from '../../components/common/Button';
import LanguageSelector from '../../components/common/LanguageSelector';
import VoiceInputButton from '../../components/common/VoiceInputButton';
import DashboardNavigation from '../../components/common/DashboardNavigation';

const CROP_CATEGORIES = [
  'All Crops',
  'Paddy',
  'Sugarcane',
  'Cotton',
  'Maize',
  'Coconut',
  'Vegetables',
  'Arecanut',
  'Coffee',
  'Millets / Ragi',
  'Pulses',
  'Other Crops'
];

const AGRICULTURAL_ACTIVITIES = [
  'All Activities',
  'Ploughing',
  'Sowing',
  'Transplanting',
  'Weeding',
  'Spraying',
  'Irrigation',
  'Harvesting',
  'Packing',
  'Livestock Care'
];

export const JobDiscoveryPage = () => {
  const { user } = useAuth();
  const { t } = useAccessibility();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter state
  const [search, setSearch] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All Crops');
  const [selectedActivity, setSelectedActivity] = useState('All Activities');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [villageFilter, setVillageFilter] = useState('');
  const [minWage, setMinWage] = useState('');
  const [maxExperience, setMaxExperience] = useState('');
  const [workDate, setWorkDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Load districts catalog
  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const data = await api.getKarnatakaDistricts();
        if (data && data.districts) {
          setDistricts(data.districts);
        }
      } catch (e) {
        console.error('Failed to load districts:', e);
      }
    };
    fetchDistricts();
  }, []);

  // Fetch jobs with active filters
  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        status: 'Active',
        my_jobs_only: false
      };

      if (search.trim()) params.search = search.trim();
      if (selectedCrop !== 'All Crops') params.crop_type = selectedCrop;
      if (selectedActivity !== 'All Activities') params.activity = selectedActivity;
      if (selectedDistrict) params.district = selectedDistrict;
      if (villageFilter.trim()) params.village = villageFilter.trim();
      if (minWage) params.min_wage = parseFloat(minWage);
      if (maxExperience) params.max_experience = parseFloat(maxExperience);
      if (workDate) params.work_date = workDate;

      const data = await api.getFarmerJobs(params);
      setJobs(data || []);
    } catch (err) {
      console.error('Error fetching discovery jobs:', err);
      setError(err.message || 'Failed to load agricultural jobs.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCrop, selectedActivity, selectedDistrict, villageFilter, minWage, maxExperience, workDate]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCrop('All Crops');
    setSelectedActivity('All Activities');
    setSelectedDistrict('');
    setVillageFilter('');
    setMinWage('');
    setMaxExperience('');
    setWorkDate('');
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col font-sans">
      
      {/* Top Header */}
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
                Agricultural Job Discovery
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSelector />
            {!user && (
              <Link
                to="/login"
                className="text-xs font-bold text-white bg-forest-700 hover:bg-forest-800 px-4 py-2 rounded-xl shadow-xs transition-colors"
              >
                Sign In to Apply
              </Link>
            )}
          </div>
        </div>
      </header>

      {(user?.role === 'worker' || user?.role === 'farmer') && (
        <DashboardNavigation
          role={user.role}
          activeItem={user.role === 'worker' ? 'jobs' : undefined}
        />
      )}

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white py-8 px-4 sm:px-6 lg:px-8 border-b border-forest-700">
        <div className="max-w-7xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-fresh-900/60 border border-fresh-600/60 px-3 py-1 rounded-full text-xs font-bold text-fresh-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Karnataka Agricultural Grid Opportunities</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Find Agricultural Work & Machinery Gigs
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 max-w-2xl leading-relaxed">
            Browse verified seasonal tasks posted by local farmers across Mandya, Shivamogga, Belagavi, and all Karnataka districts. Filter by crop, activity, wage rates, and immediate vacancies.
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8 space-y-6">
        
        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-5 border border-forest-100 shadow-soft space-y-4">
          
          {/* Search Input Row */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2 flex-1 w-full">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by job title, crop, farm location, or task..."
                  className="w-full min-h-12 pl-10 pr-4 py-3 rounded-2xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-base"
                />
              </div>
              <VoiceInputButton onTranscript={setSearch} label={t('jobSearch')} />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-colors ${
                  showFilters 
                    ? 'bg-forest-800 text-white border-forest-800' 
                    : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Filters {showFilters ? '▲' : '▼'}</span>
              </button>

              <button
                type="button"
                onClick={handleResetFilters}
                className="flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-bold text-stone-600 bg-stone-50 hover:bg-stone-100 border border-stone-200 transition-colors"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Expanded Filter Panel */}
          {showFilters && (
            <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fadeIn">
              
              {/* Crop Filter */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Crop Type
                </label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:border-forest-600 outline-hidden"
                >
                  {CROP_CATEGORIES.map((crop) => (
                    <option key={crop} value={crop}>{crop}</option>
                  ))}
                </select>
              </div>

              {/* Activity Filter */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Agricultural Activity
                </label>
                <select
                  value={selectedActivity}
                  onChange={(e) => setSelectedActivity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:border-forest-600 outline-hidden"
                >
                  {AGRICULTURAL_ACTIVITIES.map((act) => (
                    <option key={act} value={act}>{act}</option>
                  ))}
                </select>
              </div>

              {/* District Filter */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Karnataka District
                </label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs bg-white focus:border-forest-600 outline-hidden"
                >
                  <option value="">All Karnataka Districts</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name}>{d.name} ({d.kannada_name})</option>
                  ))}
                </select>
              </div>

              {/* Village Filter */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Village / Landmark
                </label>
                <input
                  type="text"
                  value={villageFilter}
                  onChange={(e) => setVillageFilter(e.target.value)}
                  placeholder="e.g. Maddur, Channapatna"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              {/* Min Wage */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Min Wage (₹)
                </label>
                <input
                  type="number"
                  value={minWage}
                  onChange={(e) => setMinWage(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              {/* Max Experience */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Max Experience Req. (Years)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={maxExperience}
                  onChange={(e) => setMaxExperience(e.target.value)}
                  placeholder="e.g. 2.0"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

              {/* Work Date */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Work Date
                </label>
                <input
                  type="date"
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs outline-hidden focus:border-forest-600"
                />
              </div>

            </div>
          )}

        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between">
          <p className="text-xs sm:text-sm font-bold text-forest-900">
            Available Postings: <span className="text-fresh-700 font-black">{jobs.length}</span> jobs found
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Jobs Grid */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-forest-100 shadow-soft">
            <div className="w-8 h-8 border-3 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-forest-900">Searching agricultural job board...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-forest-200 shadow-soft space-y-3">
            <Sprout className="w-12 h-12 text-stone-400 mx-auto" />
            <h3 className="text-base font-bold text-forest-900">No jobs match your filter criteria</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              Try adjusting your wage filter, clearing crop selection, or removing specific district filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => {
              const vacancies = Math.max(0, (job.workers_required || 0) - (job.workers_hired || 0));

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-3xl p-6 border border-forest-100 shadow-soft hover:shadow-card transition-all flex flex-col justify-between space-y-4 hover:border-forest-200"
                >
                  <div className="space-y-3">
                    
                    {/* Top tags */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-fresh-50 border border-fresh-200 text-forest-800 px-2.5 py-0.5 rounded-md flex items-center gap-1">
                        <Sprout className="w-3 h-3 text-fresh-600" />
                        {job.crop_type}
                      </span>

                      <span className="text-[10px] font-mono font-bold bg-stone-100 text-stone-600 px-2 py-0.5 rounded">
                        #JOB-{String(job.id).padStart(4, '0')}
                      </span>
                    </div>

                    {/* Job Title & Activity */}
                    <div>
                      <h3 className="text-base font-black text-forest-900 leading-snug hover:text-fresh-700 transition-colors">
                        <Link to={`/jobs/${job.id}`}>
                          {job.title}
                        </Link>
                      </h3>
                      <p className="text-xs font-semibold text-stone-500 mt-0.5">
                        {job.activity} • Posted by {job.farmer_name}
                      </p>
                    </div>

                    {/* Description excerpt */}
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {job.description}
                    </p>

                    {/* Vacancy & Hiring Indicator */}
                    <div className="p-3 bg-cream-100 rounded-2xl border border-forest-100 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest-900 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-forest-700" />
                          Crew Openings:
                        </span>
                        <strong className="text-forest-800">
                          {job.workers_hired || 0} / {job.workers_required} Hired
                        </strong>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-stone-500">Remaining Vacancies:</span>
                        <span className={`font-black ${vacancies > 0 ? 'text-amber-600' : 'text-stone-400'}`}>
                          {vacancies} {vacancies === 1 ? 'spot' : 'spots'} left
                        </span>
                      </div>
                    </div>

                    {/* Key Details List */}
                    <div className="space-y-1.5 text-xs text-stone-600 pt-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">{job.work_location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span>{job.work_date} • {job.start_time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wrench className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="truncate">Equip: {job.equipment_arrangement}</span>
                      </div>
                    </div>

                    {/* Skills pills */}
                    {job.required_skills && job.required_skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {job.required_skills.slice(0, 3).map((skill, i) => (
                          <span key={i} className="text-[10px] bg-stone-100 text-stone-700 px-2 py-0.5 rounded font-medium">
                            {skill}
                          </span>
                        ))}
                        {job.required_skills.length > 3 && (
                          <span className="text-[10px] text-stone-400 font-bold self-center">
                            +{job.required_skills.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                  </div>

                  {/* Card Bottom Row: Wage & Action */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-stone-400 block">Wage Rate</span>
                      <strong className="text-base font-black text-forest-900">
                        ₹{job.wage_per_worker?.toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-stone-500 ml-1">/ {job.wage_type}</span>
                      </strong>
                    </div>

                    <Link
                      to={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      <span>View & Apply</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </main>

    </div>
  );
};

export default JobDiscoveryPage;
