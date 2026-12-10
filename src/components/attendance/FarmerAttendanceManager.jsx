import React, { useState, useEffect, useCallback } from 'react';
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar, 
  MapPin, 
  DollarSign, 
  Filter, 
  RefreshCw, 
  AlertCircle, 
  Edit3, 
  Phone, 
  Briefcase, 
  Check, 
  X,
  History,
  TrendingUp,
  FileText
} from 'lucide-react';
import api from '../../services/api';
import Button from '../common/Button';

export const FarmerAttendanceManager = ({ initialJobId = null, onBack = null }) => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(initialJobId || '');
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Roster & Summary state
  const [rosterData, setRosterData] = useState(null);
  const [farmerSummary, setFarmerSummary] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('roster'); // 'roster' | 'history'

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Remarks edit modal state
  const [remarksModalWorker, setRemarksModalWorker] = useState(null);
  const [remarksText, setRemarksText] = useState('');
  const [savingRemarks, setSavingRemarks] = useState(false);

  // Load farmer jobs & overall summary
  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [jobsData, summaryData] = await Promise.all([
        api.getFarmerJobs().catch(() => []),
        api.getFarmerAttendanceSummary().catch(() => null)
      ]);

      setJobs(jobsData || []);
      setFarmerSummary(summaryData);

      // Auto-select first job if not specified
      if (!selectedJobId && jobsData && jobsData.length > 0) {
        setSelectedJobId(jobsData[0].id);
        if (jobsData[0].work_date) {
          // If job date is valid YYYY-MM-DD, set as default
          setSelectedDate(jobsData[0].work_date);
        }
      }
    } catch (err) {
      console.error('Failed to load attendance initial data:', err);
      setError(err.message || 'Unable to load agricultural jobs.');
    } finally {
      setLoading(false);
    }
  }, [selectedJobId]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Load specific job attendance roster
  const loadJobRoster = useCallback(async (isSilent = false) => {
    if (!selectedJobId) {
      setRosterData(null);
      return;
    }

    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [roster, history, summary] = await Promise.all([
        api.getJobAttendanceRoster(selectedJobId, selectedDate),
        api.getFarmerAttendance({ job_id: selectedJobId }),
        api.getFarmerAttendanceSummary({ job_id: selectedJobId, attendance_date: selectedDate })
      ]);

      setRosterData(roster);
      setAttendanceHistory(history || []);
      setFarmerSummary(summary);
    } catch (err) {
      console.error('Failed to fetch job attendance roster:', err);
      setError(err.message || 'Unable to retrieve worker roster for this job.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedJobId, selectedDate]);

  useEffect(() => {
    if (selectedJobId) {
      loadJobRoster();
    }
  }, [selectedJobId, selectedDate, loadJobRoster]);

  // Handle Mark Attendance (Present / Absent)
  const handleMarkAttendance = async (bookingId, status, remarks = null) => {
    try {
      setActionLoadingId(bookingId);
      setError('');

      await api.markAttendance({
        booking_id: bookingId,
        attendance_date: selectedDate,
        status: status,
        remarks: remarks || undefined
      });

      setSuccessMsg(`Marked worker as ${status} successfully.`);
      await loadJobRoster(true);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Failed to mark attendance:', err);
      setError(err.message || 'Failed to record attendance. Please try again.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Open remarks modal
  const handleOpenRemarks = (workerItem) => {
    setRemarksModalWorker(workerItem);
    setRemarksText(workerItem.remarks || '');
  };

  // Save updated remarks
  const handleSaveRemarks = async (e) => {
    e.preventDefault();
    if (!remarksModalWorker) return;

    try {
      setSavingRemarks(true);
      if (remarksModalWorker.attendance_id) {
        await api.updateAttendance(remarksModalWorker.attendance_id, {
          remarks: remarksText.trim() || undefined
        });
      } else {
        await api.markAttendance({
          booking_id: remarksModalWorker.booking_id,
          attendance_date: selectedDate,
          status: remarksModalWorker.status !== 'Pending' ? remarksModalWorker.status : 'Present',
          remarks: remarksText.trim() || undefined
        });
      }

      setSuccessMsg('Remarks updated successfully.');
      setRemarksModalWorker(null);
      await loadJobRoster(true);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update remarks.');
    } finally {
      setSavingRemarks(false);
    }
  };

  // Filter roster workers by status filter
  const filteredRoster = (rosterData?.roster || []).filter((w) => {
    if (statusFilter === 'ALL') return true;
    return w.status.toUpperCase() === statusFilter;
  });

  const selectedJobObj = jobs.find((j) => String(j.id) === String(selectedJobId));

  return (
    <div className="space-y-6">
      {/* Top Banner / Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest-50 border border-forest-200 text-forest-800 rounded-full text-xs font-bold mb-2">
            <Users className="w-3.5 h-3.5 text-forest-700" />
            <span>Phase 7: Agricultural Attendance Hub</span>
          </div>
          <h2 className="text-2xl font-black text-forest-900 tracking-tight">
            Worker Attendance Management
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Track daily field presence, mark booked workers Present or Absent, and maintain certified wage records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onBack && (
            <button
              onClick={onBack}
              className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
            >
              Back
            </button>
          )}

          <button
            onClick={() => loadJobRoster(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-xl text-xs font-bold transition-colors"
            title="Refresh Roster"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-fresh-50 border border-fresh-200 text-forest-800 text-xs sm:text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-fresh-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Booked</span>
            <Users className="w-4 h-4 text-forest-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-forest-900">
            {rosterData?.summary?.total_booked_workers ?? farmerSummary?.total_booked_workers ?? 0}
          </div>
          <p className="text-[11px] text-stone-600 mt-1">Confirmed workers</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200/80 bg-emerald-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Present</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">
            {rosterData?.summary?.present_workers ?? farmerSummary?.present_workers ?? 0}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold mt-1">Workers on-site</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-red-200/80 bg-red-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-red-600 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Absent</span>
            <XCircle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-700">
            {rosterData?.summary?.absent_workers ?? farmerSummary?.absent_workers ?? 0}
          </div>
          <p className="text-[11px] text-red-700 font-semibold mt-1">Unreported shifts</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 bg-amber-50/20 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Pending</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700">
            {rosterData?.summary?.pending_attendance ?? farmerSummary?.pending_attendance ?? 0}
          </div>
          <p className="text-[11px] text-amber-700 font-semibold mt-1">Awaiting roll-call</p>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-forest-800 to-forest-900 text-white p-4 sm:p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-fresh-300 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Attendance %</span>
            <TrendingUp className="w-4 h-4 text-fresh-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-fresh-400">
            {rosterData?.summary?.attendance_percentage ?? farmerSummary?.attendance_percentage ?? 0}%
          </div>
          <p className="text-[10px] text-stone-300 mt-1">Present ÷ (Present + Absent)</p>
        </div>
      </div>

      {/* Controls & Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Select Job */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-forest-700" />
              <span>Select Agricultural Job</span>
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
            >
              {jobs.length === 0 ? (
                <option value="">No farm jobs available</option>
              ) : (
                jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} ({j.crop_type} • {j.work_date})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Select Attendance Date */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-forest-700" />
              <span>Attendance Date</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-cream-50 border border-stone-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600"
            />
          </div>

          {/* Filter Status */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1.5 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-forest-700" />
              <span>Filter Status</span>
            </label>
            <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl">
              {['ALL', 'PRESENT', 'ABSENT', 'PENDING'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                    statusFilter === st
                      ? 'bg-white text-forest-900 shadow-xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Job Context Banner */}
        {selectedJobObj && (
          <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-bold text-forest-900">{selectedJobObj.title}</span>
              <span className="px-2 py-0.5 rounded-full bg-fresh-100 text-forest-800 font-bold">
                {selectedJobObj.crop_type}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-semibold">
                {selectedJobObj.activity}
              </span>
              <span className="flex items-center gap-1 text-stone-500">
                <MapPin className="w-3 h-3 text-stone-400" />
                {selectedJobObj.work_location}
              </span>
            </div>

            <div className="flex items-center gap-3 text-stone-700 font-semibold">
              <span className="flex items-center gap-1 text-forest-700 font-bold">
                <DollarSign className="w-3.5 h-3.5" />
                ₹{selectedJobObj.wage_per_worker}/{selectedJobObj.wage_type}
              </span>
              <span>
                Required: {selectedJobObj.workers_required} • Hired: {selectedJobObj.workers_hired}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs: Daily Roll-Call Roster vs Attendance History */}
      <div className="flex items-center gap-2 border-b border-stone-200">
        <button
          onClick={() => setActiveTab('roster')}
          className={`pb-3 text-xs sm:text-sm font-black flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'roster'
              ? 'border-forest-700 text-forest-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Worker Roll-Call Roster ({filteredRoster.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`pb-3 text-xs sm:text-sm font-black flex items-center gap-2 border-b-2 transition-all ${
            activeTab === 'history'
              ? 'border-forest-700 text-forest-800'
              : 'border-transparent text-stone-500 hover:text-stone-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Attendance History Records ({attendanceHistory.length})</span>
        </button>
      </div>

      {/* Roster Tab View */}
      {activeTab === 'roster' && (
        <div className="space-y-4">
          {loading ? (
            <div className="py-16 text-center text-stone-500 text-xs sm:text-sm flex flex-col items-center justify-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-forest-600" />
              <span>Loading worker attendance roster...</span>
            </div>
          ) : filteredRoster.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-stone-300">
              <Users className="w-10 h-10 text-stone-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800">No Workers Found for This Criteria</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                {rosterData?.roster?.length === 0
                  ? 'No workers have been booked for this job yet. Accept applications or hire AI recommended candidates to build your field crew.'
                  : `No workers match the status filter '${statusFilter}'. Switch filters to view all workers.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {filteredRoster.map((worker) => {
                const isWorking = actionLoadingId === worker.booking_id;
                const isPresent = worker.status === 'Present';
                const isAbsent = worker.status === 'Absent';
                const isPending = worker.status === 'Pending';

                return (
                  <div
                    key={worker.booking_id}
                    className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isPresent
                        ? 'border-emerald-300 bg-emerald-50/10'
                        : isAbsent
                        ? 'border-red-300 bg-red-50/10'
                        : 'border-stone-200'
                    }`}
                  >
                    {/* Worker Info */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center font-black text-sm shrink-0 border border-forest-200">
                        {worker.worker_name.charAt(0)}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm sm:text-base font-bold text-stone-900">
                            {worker.worker_name}
                          </h4>

                          {/* Status Badge */}
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                              isPresent
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                : isAbsent
                                ? 'bg-red-100 text-red-800 border border-red-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {isPresent && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                            {isAbsent && <XCircle className="w-3 h-3 text-red-600" />}
                            {isPending && <Clock className="w-3 h-3 text-amber-600" />}
                            <span>{worker.status}</span>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-stone-400" />
                            {worker.worker_village}, {worker.worker_district}
                          </span>

                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-stone-400" />
                            {worker.worker_mobile}
                          </span>

                          <span className="font-bold text-forest-700">
                            ₹{worker.agreed_wage}/{worker.wage_type}
                          </span>
                        </div>

                        {/* Remarks display if present */}
                        {worker.remarks && (
                          <div className="mt-1.5 text-xs text-stone-600 bg-stone-50 border border-stone-200/80 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                            <FileText className="w-3 h-3 text-stone-400 shrink-0" />
                            <span className="italic">"{worker.remarks}"</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons: Quick Present / Absent */}
                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        onClick={() => handleMarkAttendance(worker.booking_id, 'Present')}
                        disabled={isWorking}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          isPresent
                            ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
                            : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                        title="Mark Present"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Present</span>
                      </button>

                      <button
                        onClick={() => handleMarkAttendance(worker.booking_id, 'Absent')}
                        disabled={isWorking}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                          isAbsent
                            ? 'bg-red-600 text-white shadow-sm ring-2 ring-red-300'
                            : 'bg-red-50 text-red-800 hover:bg-red-100 border border-red-200'
                        }`}
                        title="Mark Absent"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Absent</span>
                      </button>

                      <button
                        onClick={() => handleOpenRemarks(worker)}
                        className="p-2 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded-xl transition-colors"
                        title="Add/Edit Remarks"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Attendance History Tab View */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          {attendanceHistory.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-stone-300">
              <History className="w-10 h-10 text-stone-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800">No Attendance History Recorded</h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                Mark attendance on the roll-call roster to build historical audit logs for this agricultural job.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50 text-stone-600 font-bold border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Worker Name</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Job Title</th>
                      <th className="py-3 px-4">Wage</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Remarks</th>
                      <th className="py-3 px-4">Marked At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {attendanceHistory.map((rec) => (
                      <tr key={rec.id} className="hover:bg-cream-50/50">
                        <td className="py-3 px-4 font-bold text-stone-800">{rec.attendance_date}</td>
                        <td className="py-3 px-4 font-bold text-forest-900">{rec.worker_name}</td>
                        <td className="py-3 px-4 text-stone-500">{rec.worker_village || 'Mandya'}</td>
                        <td className="py-3 px-4 text-stone-700">{rec.job_title}</td>
                        <td className="py-3 px-4 font-semibold text-stone-800">
                          ₹{rec.agreed_wage}/{rec.wage_type}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                              rec.status === 'Present'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rec.status === 'Absent'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-stone-600 max-w-xs truncate">
                          {rec.remarks || '—'}
                        </td>
                        <td className="py-3 px-4 text-stone-400 text-[11px]">
                          {rec.marked_at ? new Date(rec.marked_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Remarks Modal */}
      {remarksModalWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-forest-700" />
                <h3 className="font-bold text-base text-stone-900">Attendance Remarks</h3>
              </div>
              <button
                onClick={() => setRemarksModalWorker(null)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <p className="text-xs text-stone-600 mb-2">
                Worker: <span className="font-bold text-forest-900">{remarksModalWorker.worker_name}</span> • Date: {selectedDate}
              </p>
              <textarea
                value={remarksText}
                onChange={(e) => setRemarksText(e.target.value)}
                placeholder="e.g. Arrived on time at 07:30 AM, completed mechanized transplanting section 2..."
                rows={4}
                className="w-full bg-cream-50 border border-stone-300 rounded-xl p-3 text-xs sm:text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-forest-600 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRemarksModalWorker(null)}
                className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl"
              >
                Cancel
              </button>
              <Button
                variant="primary"
                onClick={handleSaveRemarks}
                disabled={savingRemarks}
                className="text-xs font-bold"
              >
                {savingRemarks ? 'Saving...' : 'Save Remarks'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerAttendanceManager;
