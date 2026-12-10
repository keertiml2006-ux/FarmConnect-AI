import React from 'react';
import { 
  X, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  Wrench, 
  ShieldAlert, 
  FileText, 
  Edit3, 
  XCircle, 
  Trash2,
  CheckCircle2,
  Sprout,
  AlertTriangle
} from 'lucide-react';
import Button from '../common/Button';

export const JobDetailsModal = ({ 
  isOpen, 
  onClose, 
  job, 
  onEdit, 
  onCancel, 
  onDelete,
  onFindMatchingWorkers 
}) => {
  if (!isOpen || !job) return null;

  const vacancies = Math.max(0, (job.workers_required || 0) - (job.workers_hired || 0));
  const fillPercentage = job.workers_required > 0 
    ? Math.min(100, Math.round(((job.workers_hired || 0) / job.workers_required) * 100))
    : 0;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-fresh-100 text-forest-800 border-fresh-300';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Completed':
        return 'bg-stone-100 text-stone-700 border-stone-300';
      case 'Cancelled':
        return 'bg-red-100 text-red-700 border-red-300';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-300';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-forest-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-forest-800 to-forest-700 text-white flex items-center justify-between shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold bg-forest-900/80 px-2.5 py-0.5 rounded text-fresh-300 border border-forest-600">
                #JOB-{String(job.id).padStart(4, '0')}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(job.status)}`}>
                {job.status}
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              {job.title}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-forest-200 hover:text-white hover:bg-forest-600/50 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Vacancy & Hiring Progress Card */}
          <div className="bg-cream-100 rounded-2xl p-4 sm:p-5 border border-forest-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-forest-700" />
                Workforce Vacancy Tracking
              </span>
              <span className="text-xs font-bold text-forest-800">
                {job.workers_hired || 0} of {job.workers_required} Filled ({fillPercentage}%)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-stone-200 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-fresh-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${fillPercentage}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Needed</span>
                <span className="text-base font-black text-forest-900">{job.workers_required}</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Hired</span>
                <span className="text-base font-black text-fresh-700">{job.workers_hired || 0}</span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Open Vacancies</span>
                <span className={`text-base font-black ${vacancies > 0 ? 'text-amber-600' : 'text-stone-400'}`}>
                  {vacancies}
                </span>
              </div>
            </div>
          </div>

          {/* Key Job Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Crop Type</span>
              <strong className="text-xs sm:text-sm font-bold text-forest-900 flex items-center gap-1 mt-0.5">
                <Sprout className="w-3.5 h-3.5 text-fresh-600 shrink-0" />
                <span>{job.crop_type}</span>
              </strong>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Activity</span>
              <strong className="text-xs sm:text-sm font-bold text-forest-900 block mt-0.5">
                {job.activity}
              </strong>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Wage Offer</span>
              <strong className="text-xs sm:text-sm font-bold text-forest-900 block mt-0.5">
                ₹{job.wage_per_worker?.toLocaleString('en-IN')} / {job.wage_type}
              </strong>
            </div>

            <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Total Budget</span>
              <strong className="text-xs sm:text-sm font-bold text-forest-900 block mt-0.5">
                ₹{((job.wage_per_worker || 0) * (job.workers_required || 1)).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          {/* Schedule & Location */}
          <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-2.5 text-xs text-stone-700">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-stone-900 block">Work Location:</span>
                <span>{job.work_location}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-stone-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-stone-400" />
                <span><strong>Date:</strong> {job.work_date}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-stone-400" />
                <span><strong>Time & Duration:</strong> {job.start_time} ({job.duration})</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900">
              Task Scope & Description
            </h4>
            <p className="text-xs text-stone-600 leading-relaxed bg-stone-50 p-3.5 rounded-xl border border-stone-200">
              {job.description}
            </p>
          </div>

          {/* Required Skills & Experience */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900">
                Worker Skills & Experience
              </h4>
              <span className="text-xs text-stone-500 font-medium">
                Min. Experience: <strong>{job.required_experience_years || 0} years</strong>
              </span>
            </div>
            {job.required_skills && job.required_skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {job.required_skills.map((s, idx) => (
                  <span
                    key={idx}
                    className="bg-fresh-50 border border-fresh-200 text-fresh-900 text-xs px-2.5 py-1 rounded-lg font-medium"
                  >
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400 italic">No specific skill certification required.</p>
            )}
          </div>

          {/* Equipment & Arrangement */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-900 flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5 text-forest-700" />
                Equipment & Machinery
              </h4>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-forest-100 text-forest-800">
                {job.equipment_arrangement}
              </span>
            </div>
            {job.required_equipment && job.required_equipment.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {job.required_equipment.map((eq, idx) => (
                  <span
                    key={idx}
                    className="bg-stone-100 border border-stone-200 text-stone-800 text-xs px-2.5 py-1 rounded-lg font-medium"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-stone-400 italic">Standard manual hand tools.</p>
            )}
          </div>

          {/* Special & Safety Requirements */}
          {(job.special_requirements || job.safety_requirements) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {job.special_requirements && (
                <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-xl space-y-1">
                  <strong className="text-amber-900 font-bold flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-amber-700" /> Special Instructions
                  </strong>
                  <p className="text-amber-800 text-[11px] leading-relaxed">
                    {job.special_requirements}
                  </p>
                </div>
              )}

              {job.safety_requirements && (
                <div className="bg-red-50/70 border border-red-200 p-3 rounded-xl space-y-1">
                  <strong className="text-red-900 font-bold flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-700" /> Safety Protocols
                  </strong>
                  <p className="text-red-800 text-[11px] leading-relaxed">
                    {job.safety_requirements}
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            {job.status !== 'Cancelled' && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Are you sure you want to cancel the job "${job.title}"?`)) {
                    onCancel(job.id);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 hover:bg-amber-100/70 px-3 py-2 rounded-xl border border-amber-200 transition-colors"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Job</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Are you sure you want to permanently delete "${job.title}"? This action cannot be undone.`)) {
                  onDelete(job.id);
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-xl border border-red-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {onFindMatchingWorkers && job.status === 'Active' && (
              <button
                type="button"
                onClick={() => onFindMatchingWorkers(job)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-fresh-600 hover:bg-fresh-700 px-3.5 py-2 rounded-xl shadow-xs transition-colors"
              >
                <Sprout className="w-3.5 h-3.5" />
                <span>Find Matching Workers</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onEdit(job)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-800 bg-forest-100 hover:bg-forest-200 px-3.5 py-2 rounded-xl border border-forest-300 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Job</span>
            </button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default JobDetailsModal;
