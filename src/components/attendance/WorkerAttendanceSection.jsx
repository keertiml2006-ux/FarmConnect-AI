import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  DollarSign, 
  RefreshCw, 
  AlertCircle, 
  FileText, 
  Briefcase, 
  ShieldCheck, 
  User, 
  History,
  TrendingUp,
  Filter
} from 'lucide-react';
import api from '../../services/api';

export const WorkerAttendanceSection = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadWorkerAttendanceData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      setError('');

      const [records, bookingsData] = await Promise.all([
        api.getWorkerAttendance(),
        api.getBookings().catch(() => [])
      ]);

      setAttendanceRecords(records || []);
      setBookings(bookingsData || []);
    } catch (err) {
      console.error('Failed to load worker attendance history:', err);
      setError(err.message || 'Unable to retrieve your attendance records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadWorkerAttendanceData();
  }, [loadWorkerAttendanceData]);

  // Derived statistics
  const presentCount = attendanceRecords.filter((r) => r.status === 'Present').length;
  const absentCount = attendanceRecords.filter((r) => r.status === 'Absent').length;
  const totalMarked = presentCount + absentCount;
  const attendanceRate = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0;

  // Filter records
  const filteredRecords = attendanceRecords.filter((rec) => {
    if (statusFilter === 'ALL') return true;
    return rec.status.toUpperCase() === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-forest-50 border border-forest-200 text-forest-800 rounded-full text-xs font-bold mb-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-fresh-600" />
            <span>Worker Field Attendance Audit</span>
          </div>
          <h2 className="text-2xl font-black text-forest-900 tracking-tight">
            My Attendance & Shift History
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Review your verified daily attendance, shift logs, and wage records across all agricultural assignments.
          </p>
        </div>

        <button
          onClick={() => loadWorkerAttendanceData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-xl text-xs font-bold transition-colors self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Audit Disclaimer Notice */}
      <div className="bg-forest-900/5 border border-forest-800/10 rounded-2xl p-4 flex items-start gap-3 text-xs text-forest-900">
        <ShieldCheck className="w-5 h-5 text-forest-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Official Verification Policy</p>
          <p className="text-stone-600 mt-0.5 leading-relaxed">
            Attendance records are verified and logged directly by your employing farmer upon daily roll call. Workers cannot modify past records. For any discrepancy, speak with your farm supervisor.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Booked Shifts</span>
          <div className="text-2xl sm:text-3xl font-black text-forest-900 my-1">
            {bookings.length}
          </div>
          <p className="text-[11px] text-stone-600">Total accepted bookings</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Present Days</span>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700 my-1">
            {presentCount}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">Completed workdays</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-red-200 bg-red-50/20 shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold text-red-700 uppercase tracking-wider">Absent Days</span>
          <div className="text-2xl sm:text-3xl font-black text-red-700 my-1">
            {absentCount}
          </div>
          <p className="text-[11px] text-red-700 font-semibold">Recorded absences</p>
        </div>

        <div className="bg-gradient-to-br from-forest-800 to-forest-900 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <span className="text-xs font-bold text-fresh-300 uppercase tracking-wider">Attendance Rate</span>
          <div className="text-2xl sm:text-3xl font-black text-fresh-400 my-1">
            {attendanceRate}%
          </div>
          <p className="text-[10px] text-stone-300">Reliability performance</p>
        </div>
      </div>

      {/* Filter and Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <h3 className="text-base font-black text-forest-900 flex items-center gap-2">
          <History className="w-4 h-4 text-forest-700" />
          <span>Attendance Log History ({filteredRecords.length})</span>
        </h3>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl self-start sm:self-auto">
          {['ALL', 'PRESENT', 'ABSENT'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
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

      {/* Attendance History Cards */}
      {loading ? (
        <div className="py-16 text-center text-stone-500 text-xs sm:text-sm flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-forest-600" />
          <span>Loading verified attendance history...</span>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-dashed border-stone-300">
          <Calendar className="w-10 h-10 text-stone-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-stone-800">No Attendance Records Yet</h3>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            {attendanceRecords.length === 0
              ? 'Your employing farmers have not yet logged roll-call records for your booked jobs. As shifts take place, verified logs will appear here.'
              : `No attendance records match the filter '${statusFilter}'.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRecords.map((rec) => {
            const isPresent = rec.status === 'Present';

            return (
              <div
                key={rec.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isPresent ? 'border-emerald-200' : 'border-red-200'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                      isPresent
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                        : 'bg-red-100 text-red-800 border-red-200'
                    }`}
                  >
                    {isPresent ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm sm:text-base font-bold text-stone-900">
                        {rec.job_title}
                      </h4>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isPresent
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                      <span className="flex items-center gap-1 font-semibold text-stone-700">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        {rec.attendance_date}
                      </span>

                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-stone-400" />
                        Farmer: {rec.farmer_name}
                      </span>

                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        {rec.work_location || 'Mandya, Karnataka'}
                      </span>

                      <span className="font-bold text-forest-700">
                        ₹{rec.agreed_wage}/{rec.wage_type}
                      </span>
                    </div>

                    {rec.remarks && (
                      <div className="mt-1.5 text-xs text-stone-600 bg-stone-50 border border-stone-200/80 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                        <FileText className="w-3 h-3 text-stone-400 shrink-0" />
                        <span className="italic">"{rec.remarks}"</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-right text-[11px] text-stone-400 shrink-0 self-end sm:self-center">
                  <span>Verified by Farmer</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default WorkerAttendanceSection;
