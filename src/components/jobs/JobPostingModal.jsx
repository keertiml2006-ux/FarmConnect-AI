import React, { useState, useEffect } from 'react';
import { 
  X, 
  Briefcase, 
  Sprout, 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Users, 
  Wrench, 
  ShieldAlert, 
  FileText, 
  AlertCircle, 
  Check, 
  Plus, 
  Trash2,
  Sparkles
} from 'lucide-react';
import Button from '../common/Button';

const CROP_OPTIONS = [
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

const ACTIVITY_OPTIONS = [
  'Ploughing',
  'Sowing',
  'Transplanting',
  'Weeding',
  'Spraying',
  'Irrigation',
  'Harvesting',
  'Post-harvest processing',
  'Packing',
  'Livestock Care'
];

const WAGE_TYPE_OPTIONS = ['Daily', 'Hourly', 'Fixed'];

const EQUIPMENT_ARRANGEMENT_OPTIONS = [
  'Farmer provides',
  'Worker provides',
  'Rental required'
];

const COMMON_SKILLS = [
  'Manual Paddy Transplanting',
  'Tractor Plowing & Leveling',
  'Sugarcane Harvesting & Loading',
  'Arecanut Plucking & Processing',
  'Precision Drone Piloting',
  'Drip Irrigation & Fertigation',
  'Combine Harvester Operation',
  'Manual Weed Eradication'
];

const COMMON_EQUIPMENT = [
  'Mahindra 575 DI Tractor',
  'VST Shakti Power Tiller',
  'Kubota Combine Harvester',
  'Aspee Battery Knapsack Sprayer',
  'Yanmar Paddy Transplanter',
  'Shaktiman Rotavator',
  'Manual Sickles & Cutting Blades'
];

export const JobPostingModal = ({ isOpen, onClose, onJobSaved, jobToEdit = null }) => {
  const isEditing = Boolean(jobToEdit);

  const initialFormData = {
    title: '',
    crop_type: 'Paddy',
    activity: 'Harvesting',
    description: '',
    field_condition: '',
    scope_of_work: '',
    expected_age: '',
    expected_deliverables: '',
    amenities_provisions: '',
    required_skills: [],
    required_experience_years: 1.0,
    workers_required: 5,
    work_location: '',
    work_date: '',
    start_time: '06:30 AM',
    duration: '1 Day (8 Hours)',
    wage_per_worker: 550,
    wage_type: 'Daily',
    required_equipment: [],
    equipment_arrangement: 'Farmer provides',
    special_requirements: '',
    safety_requirements: '',
    status: 'Active'
  };

  const [formData, setFormData] = useState(initialFormData);
  const [newSkill, setNewSkill] = useState('');
  const [newEquipment, setNewEquipment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (jobToEdit) {
      setFormData({
        title: jobToEdit.title || '',
        crop_type: jobToEdit.crop_type || 'Paddy',
        activity: jobToEdit.activity || 'Harvesting',
        description: jobToEdit.description || '',
        field_condition: jobToEdit.field_condition || '',
        scope_of_work: jobToEdit.scope_of_work || '',
        expected_age: jobToEdit.expected_age || '',
        expected_deliverables: jobToEdit.expected_deliverables || '',
        amenities_provisions: jobToEdit.amenities_provisions || '',
        required_skills: jobToEdit.required_skills || [],
        required_experience_years: jobToEdit.required_experience_years ?? 1.0,
        workers_required: jobToEdit.workers_required || 5,
        work_location: jobToEdit.work_location || '',
        work_date: jobToEdit.work_date || '',
        start_time: jobToEdit.start_time || '06:30 AM',
        duration: jobToEdit.duration || '1 Day (8 Hours)',
        wage_per_worker: jobToEdit.wage_per_worker || 550,
        wage_type: jobToEdit.wage_type || 'Daily',
        required_equipment: jobToEdit.required_equipment || [],
        equipment_arrangement: jobToEdit.equipment_arrangement || 'Farmer provides',
        special_requirements: jobToEdit.special_requirements || '',
        safety_requirements: jobToEdit.safety_requirements || '',
        status: jobToEdit.status || 'Active'
      });
    } else {
      setFormData(initialFormData);
    }
    setError('');
  }, [jobToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'workers_required' ? parseInt(value) || 0 :
              name === 'required_experience_years' || name === 'wage_per_worker' ? parseFloat(value) || 0 :
              value
    }));
  };

  const handleAddSkill = (skill) => {
    const s = skill.trim();
    if (s && !formData.required_skills.includes(s)) {
      setFormData((prev) => ({
        ...prev,
        required_skills: [...prev.required_skills, s]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      required_skills: prev.required_skills.filter((s) => s !== skillToRemove)
    }));
  };

  const handleAddEquipment = (eq) => {
    const item = eq.trim();
    if (item && !formData.required_equipment.includes(item)) {
      setFormData((prev) => ({
        ...prev,
        required_equipment: [...prev.required_equipment, item]
      }));
      setNewEquipment('');
    }
  };

  const handleRemoveEquipment = (eqToRemove) => {
    setFormData((prev) => ({
      ...prev,
      required_equipment: prev.required_equipment.filter((e) => e !== eqToRemove)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.title.trim()) {
      setError('Please provide a job title.');
      return;
    }
    if (!formData.description.trim() || formData.description.trim().length < 10) {
      setError('Job description must be at least 10 characters long.');
      return;
    }
    if (!formData.work_location.trim()) {
      setError('Please enter the work location (village, plot landmark, or taluk).');
      return;
    }
    if (!formData.work_date.trim()) {
      setError('Please select or specify the work date.');
      return;
    }
    if (!formData.workers_required || formData.workers_required < 1) {
      setError('Number of workers required must be at least 1.');
      return;
    }
    if (!formData.wage_per_worker || formData.wage_per_worker <= 0) {
      setError('Wage per worker must be greater than zero.');
      return;
    }

    try {
      setSubmitting(true);
      await onJobSaved(formData, isEditing ? jobToEdit.id : null);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save job posting.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 md:p-6 animate-fadeIn">
      <div 
        className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-forest-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-forest-800 to-forest-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-forest-900/80 flex items-center justify-center text-fresh-400 border border-forest-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {isEditing ? 'Edit Agricultural Job' : 'Post New Agricultural Job'}
              </h2>
              <p className="text-xs text-fresh-200">
                {isEditing ? 'Update task requirements, vacancies, or compensation' : 'Broadcast requirements to verified agricultural workforce'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-forest-200 hover:text-white hover:bg-forest-600/50 rounded-xl transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Basic Job Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-2 pb-1 border-b border-stone-200">
              <Sprout className="w-4 h-4 text-forest-600" />
              <span>1. Agricultural Task & Classification</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Job Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Sugarcane Harvesting & Trolley Stacking Crew"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Crop Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="crop_type"
                  value={formData.crop_type}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm bg-white"
                  required
                >
                  {CROP_OPTIONS.map((crop) => (
                    <option key={crop} value={crop}>{crop}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Agricultural Activity <span className="text-red-500">*</span>
                </label>
                <select
                  name="activity"
                  value={formData.activity}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm bg-white"
                  required
                >
                  {ACTIVITY_OPTIONS.map((act) => (
                    <option key={act} value={act}>{act}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Detailed Job Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe field conditions, scope of work, acreage, expected deliverables, and meal provisions..."
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Field Condition
                </label>
                <textarea
                  name="field_condition"
                  rows={2}
                  value={formData.field_condition}
                  onChange={handleChange}
                  placeholder="Describe terrain, soil, crop condition, or access"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Scope of Work
                </label>
                <textarea
                  name="scope_of_work"
                  rows={2}
                  value={formData.scope_of_work}
                  onChange={handleChange}
                  placeholder="List the tasks and area to be completed"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Expected Age Range
                </label>
                <input
                  type="text"
                  name="expected_age"
                  value={formData.expected_age}
                  onChange={handleChange}
                  maxLength={50}
                  placeholder="e.g. 18-55 (optional)"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Expected Deliverables
                </label>
                <textarea
                  name="expected_deliverables"
                  rows={2}
                  value={formData.expected_deliverables}
                  onChange={handleChange}
                  placeholder="Describe the completion target or output"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Amenities & Provisions
                </label>
                <textarea
                  name="amenities_provisions"
                  rows={2}
                  value={formData.amenities_provisions}
                  onChange={handleChange}
                  placeholder="Meals, drinking water, transport, or accommodation provided"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Workforce & Work Location */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-2 pb-1 border-b border-stone-200">
              <Users className="w-4 h-4 text-forest-600" />
              <span>2. Crew Capacity & Logistics</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Workers Required <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  name="workers_required"
                  value={formData.workers_required}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Min. Experience (Years)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="40"
                  name="required_experience_years"
                  value={formData.required_experience_years}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                />
              </div>

              {isEditing && (
                <div>
                  <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                    Posting Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm bg-white"
                  >
                    <option value="Active">Active</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Work Location / Land Parcel <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  name="work_location"
                  value={formData.work_location}
                  onChange={handleChange}
                  placeholder="e.g., Survey No 42, Maddur Taluk, Mandya District (Near Old Banyan Tree)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Work Date <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="date"
                    name="work_date"
                    value={formData.work_date}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="start_time"
                    value={formData.start_time}
                    onChange={handleChange}
                    placeholder="e.g. 06:30 AM"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Duration <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g. 1 Day (8 Hours) or 3 Days"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                  required
                />
              </div>
            </div>
          </div>

          {/* Section 3: Compensation & Wage Structure */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-2 pb-1 border-b border-stone-200">
              <DollarSign className="w-4 h-4 text-forest-600" />
              <span>3. Wage & Compensation</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Wage Per Worker (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="50"
                  step="25"
                  name="wage_per_worker"
                  value={formData.wage_per_worker}
                  onChange={handleChange}
                  placeholder="e.g. 550"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 focus:ring-2 focus:ring-forest-100 outline-hidden text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Wage Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {WAGE_TYPE_OPTIONS.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, wage_type: type }))}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                        formData.wage_type === type
                          ? 'bg-forest-700 text-white border-forest-700 shadow-xs'
                          : 'bg-white text-stone-600 border-stone-200 hover:bg-forest-50'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-fresh-50 rounded-2xl border border-fresh-200 flex items-center justify-between text-xs text-forest-900">
              <span className="font-medium">Total Estimated Workforce Budget:</span>
              <strong className="text-sm font-black text-forest-800">
                ₹{(formData.wage_per_worker * formData.workers_required).toLocaleString('en-IN')}
                <span className="text-[11px] font-normal text-stone-500 ml-1">
                  ({formData.workers_required} workers × ₹{formData.wage_per_worker}/{formData.wage_type})
                </span>
              </strong>
            </div>
          </div>

          {/* Section 4: Equipment & Arrangement */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-2 pb-1 border-b border-stone-200">
              <Wrench className="w-4 h-4 text-forest-600" />
              <span>4. Equipment & Logistics Arrangement</span>
            </h3>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Equipment Provision Policy <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {EQUIPMENT_ARRANGEMENT_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, equipment_arrangement: opt }))}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                      formData.equipment_arrangement === opt
                        ? 'bg-forest-700 text-white border-forest-700 shadow-xs'
                        : 'bg-white text-stone-600 border-stone-200 hover:bg-forest-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Required Farm Machinery / Equipment
              </label>
              
              {/* Quick Select Buttons */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {COMMON_EQUIPMENT.map((eq) => {
                  const isSelected = formData.required_equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => isSelected ? handleRemoveEquipment(eq) : handleAddEquipment(eq)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-fresh-100 text-forest-800 border-fresh-400'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {isSelected ? `✓ ${eq}` : `+ ${eq}`}
                    </button>
                  );
                })}
              </div>

              {/* Custom input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  placeholder="Or enter custom equipment name..."
                  className="flex-1 px-4 py-2 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddEquipment(newEquipment);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleAddEquipment(newEquipment)}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs"
                >
                  Add
                </button>
              </div>

              {/* Selected Equipment Chips */}
              {formData.required_equipment.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.required_equipment.map((eq) => (
                    <span
                      key={eq}
                      className="inline-flex items-center gap-1.5 bg-forest-50 border border-forest-200 text-forest-800 text-xs px-2.5 py-1 rounded-lg font-medium"
                    >
                      <span>{eq}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveEquipment(eq)}
                        className="hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Skills selection */}
            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                Required Worker Skills
              </label>
              
              <div className="flex flex-wrap gap-1.5 mb-2">
                {COMMON_SKILLS.map((sk) => {
                  const isSelected = formData.required_skills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => isSelected ? handleRemoveSkill(sk) : handleAddSkill(sk)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-fresh-100 text-forest-800 border-fresh-400'
                          : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {isSelected ? `✓ ${sk}` : `+ ${sk}`}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Or enter custom required skill..."
                  className="flex-1 px-4 py-2 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(newSkill);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill(newSkill)}
                  className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs"
                >
                  Add
                </button>
              </div>

              {formData.required_skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.required_skills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 bg-fresh-50 border border-fresh-200 text-fresh-800 text-xs px-2.5 py-1 rounded-lg font-medium"
                    >
                      <span>{sk}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(sk)}
                        className="hover:text-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 5: Special & Safety Requirements */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 flex items-center gap-2 pb-1 border-b border-stone-200">
              <ShieldAlert className="w-4 h-4 text-forest-600" />
              <span>5. Safety Guidelines & Special Requirements</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Special Requirements
                </label>
                <textarea
                  name="special_requirements"
                  rows={2}
                  value={formData.special_requirements}
                  onChange={handleChange}
                  placeholder="e.g. Traditional breakfast and drinking water provided; workers must report sharp at 6:30 AM."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                  Safety Requirements
                </label>
                <textarea
                  name="safety_requirements"
                  rows={2}
                  value={formData.safety_requirements}
                  onChange={handleChange}
                  placeholder="e.g. Rubber boots mandatory for marshy paddy; face mask & gloves mandatory for pesticide spraying."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:border-forest-600 outline-hidden text-xs"
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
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
              {isEditing ? 'Save Changes' : 'Publish Job Posting'}
            </Button>
          </div>

        </form>

      </div>
    </div>
  );
};

export default JobPostingModal;
