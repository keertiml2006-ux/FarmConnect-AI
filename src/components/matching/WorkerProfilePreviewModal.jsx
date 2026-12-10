import React from 'react';
import { 
  X, 
  User, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Wrench, 
  Award, 
  ShieldCheck, 
  Phone,
  Sprout
} from 'lucide-react';
import Button from '../common/Button';

export const WorkerProfilePreviewModal = ({ isOpen, onClose, worker }) => {
  if (!isOpen || !worker) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl border border-forest-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-forest-800 to-forest-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-forest-900/80 border border-forest-600 flex items-center justify-center text-white font-black text-lg">
              {worker.name?.charAt(0) || 'W'}
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {worker.name}
              </h3>
              <p className="text-xs text-fresh-200 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>{worker.village}, {worker.district}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-300 hover:text-white rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-stone-700">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Experience</span>
              <strong className="text-forest-900 text-sm">{worker.years_of_experience || 0} Years in Agriculture</strong>
            </div>

            <div className="bg-stone-50 p-3 rounded-2xl border border-stone-200">
              <span className="text-[10px] uppercase font-bold text-stone-400 block">Expected Wage</span>
              <strong className="text-forest-900 text-sm">{worker.expected_wage}</strong>
            </div>
          </div>

          {/* Availability */}
          <div className="p-3.5 bg-cream-100 rounded-2xl border border-forest-100 space-y-1">
            <span className="font-bold text-forest-900 block">Availability & Working Days:</span>
            <p className="text-stone-600">
              Status: <strong>{worker.availability_status}</strong>
            </p>
            {worker.available_days && worker.available_days.length > 0 && (
              <p className="text-stone-600">
                Available Days: {worker.available_days.join(', ')}
              </p>
            )}
          </div>

          {/* Skills */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-stone-400 block">Skills & Proficiencies:</span>
            {worker.skills && worker.skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {worker.skills.map((s, idx) => (
                  <span key={idx} className="bg-fresh-50 border border-fresh-200 text-forest-800 px-2.5 py-1 rounded-lg font-medium">
                    {s}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-stone-400 italic">General agricultural field labor.</p>
            )}
          </div>

          {/* Equipment Operating Skills */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase text-stone-400 block">Machinery & Equipment Operation:</span>
            {worker.equipment_operating_skills && worker.equipment_operating_skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {worker.equipment_operating_skills.map((eq, idx) => (
                  <span key={idx} className="bg-stone-100 border border-stone-200 text-stone-800 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                    <Wrench className="w-3 h-3 text-stone-500" />
                    <span>{eq}</span>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-stone-400 italic">Standard manual tools.</p>
            )}
          </div>

          {/* Crops experience */}
          {worker.crop_experience && worker.crop_experience.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold uppercase text-stone-400 block">Crop Experience:</span>
              <div className="flex flex-wrap gap-1.5">
                {worker.crop_experience.map((c, idx) => (
                  <span key={idx} className="bg-cream-200 text-forest-900 border border-cream-300 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                    <Sprout className="w-3 h-3 text-fresh-600" />
                    <span>{c}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Contact notice */}
          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-stone-500 flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span>Direct phone contact ({worker.mobile_number}) is unlocked upon application submission or invitation acceptance.</span>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WorkerProfilePreviewModal;
