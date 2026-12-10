import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  MapPin, 
  Phone, 
  Edit3, 
  Save, 
  X, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Tractor, 
  Award, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ArrowLeft,
  Sparkles,
  Plane,
  Wrench,
  Check
} from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import { useAccessibility } from '../../context/AccessibilityContext';
import LanguageSelector from '../../components/common/LanguageSelector';
import VoiceInputButton from '../../components/common/VoiceInputButton';
import DashboardNavigation from '../../components/common/DashboardNavigation';

const skillVisuals = [
  { match: 'paddy', emoji: '🌾', key: 'skillPaddy' },
  { match: 'tractor', emoji: '🚜', key: 'skillTractor' },
  { match: 'sugarcane', emoji: '🍬', key: 'skillSugarcane' },
  { match: 'arecanut', emoji: '🌰', key: 'skillArecanut' },
  { match: 'drone', emoji: '🚁', key: 'skillDrone' },
  { match: 'drip irrigation', emoji: '💧', key: 'skillIrrigation' },
  { match: 'combine', emoji: '🌾', key: 'skillCombine' },
  { match: 'weed', emoji: '🌱', key: 'skillWeeding' },
  { match: 'coffee', emoji: '☕', key: 'skillCoffee' },
  { match: 'cotton', emoji: '🧺', key: 'skillCotton' }
];
const agriculturalCategories = [
  ['Ploughing', 'activityPloughing'],
  ['Sowing', 'activitySowing'],
  ['Transplanting', 'activityTransplanting'],
  ['Weeding', 'activityWeeding'],
  ['Spraying', 'activitySpraying'],
  ['Irrigation', 'activityIrrigation'],
  ['Harvesting', 'activityHarvesting'],
  ['Post-harvest processing', 'activityPostHarvest']
];

export const WorkerProfilePage = () => {
  const { t } = useAccessibility();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  // Reference Catalogs
  const [cropsList, setCropsList] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  const [tasksList, setTasksList] = useState([]);
  const [equipmentList, setEquipmentList] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    profile_photo: '',
    mobile_number: '',
    village: '',
    district: '',
    state: 'Karnataka',
    years_of_experience: 5,
    expected_wage: '₹650 / day',
    preferred_working_distance: 20,
    bio: '',
    is_crew_leader: false,
    crew_size: 1,
    skill_ids: [],
    task_ids: [],
    crop_ids: [],
    qualifications_certifications: [],
    work_categories: [],
    newCertInput: '',
    // SEPARATE: Equipment Operating Ability
    equipment_operations: [],
    // SEPARATE: Equipment Ownership / Access
    equipment_ownerships: [],
    availability: {
      available_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      shift_preference: 'Full Day (8 hrs)',
      is_available_now: true,
      max_travel_distance_km: 20
    },
    experiences: []
  });

  const karnatakaDistricts = [
    'Haveri', 'Mandya', 'Belagavi', 'Dharwad', 'Shivamogga', 
    'Chikkamagaluru', 'Bagalkote', 'Raichur', 'Davanagere', 'Mysuru', 
    'Tumakuru', 'Hassan', 'Kolar', 'Vijayapura'
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [workerData, crops, skills, tasks, equipment] = await Promise.all([
        api.getWorkerProfile(),
        api.getCrops(),
        api.getSkills(),
        api.getTasks(),
        api.getEquipment()
      ]);

      setProfile(workerData);
      setCropsList(crops || []);
      setSkillsList(skills || []);
      setTasksList(tasks || []);
      setEquipmentList(equipment || []);

      // Populate form state from loaded profile
      setFormData({
        name: workerData.name || '',
        profile_photo: workerData.profile_photo || '',
        mobile_number: workerData.mobile_number || '',
        village: workerData.village || '',
        district: workerData.district || 'Haveri',
        state: workerData.state || 'Karnataka',
        years_of_experience: workerData.years_of_experience ?? 5,
        expected_wage: workerData.expected_wage || '₹650 / day',
        preferred_working_distance: workerData.preferred_working_distance ?? 20,
        bio: workerData.bio || '',
        is_crew_leader: workerData.is_crew_leader || false,
        crew_size: workerData.crew_size || 1,
        skill_ids: (workerData.skills || []).map(s => s.id),
        task_ids: (workerData.agricultural_activities || []).map(t => t.id),
        crop_ids: (workerData.crop_experience || []).map(c => c.id),
        qualifications_certifications: workerData.qualifications_certifications || [],
        work_categories: workerData.work_categories || [],
        newCertInput: '',
        equipment_operations: (workerData.equipment_operating_skills || []).map(op => ({
          equipment_id: op.equipment_id,
          proficiency_level: op.proficiency_level,
          has_license: op.has_license,
          license_number: op.license_number || '',
          years_operating: op.years_operating
        })),
        equipment_ownerships: (workerData.equipment_ownership_and_access || []).map(own => ({
          equipment_id: own.equipment_id,
          ownership_type: own.ownership_type,
          make_model: own.make_model || '',
          year_of_manufacture: own.year_of_manufacture || 2022,
          available_for_hire: own.available_for_hire
        })),
        availability: workerData.availability || {
          available_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          shift_preference: 'Full Day (8 hrs)',
          is_available_now: true,
          max_travel_distance_km: 20
        },
        experiences: (workerData.experiences || []).map(exp => ({
          farm_name: exp.farm_name,
          crop_name: exp.crop_name,
          task_performed: exp.task_performed,
          location: exp.location,
          duration_description: exp.duration_description,
          supervisor_contact: exp.supervisor_contact || ''
        }))
      });
    } catch (err) {
      setError(err.message || 'Failed to load worker profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSkill = (id) => {
    setFormData(prev => ({
      ...prev,
      skill_ids: prev.skill_ids.includes(id) 
        ? prev.skill_ids.filter(x => x !== id) 
        : [...prev.skill_ids, id]
    }));
  };

  const handleToggleTask = (id) => {
    setFormData(prev => ({
      ...prev,
      task_ids: prev.task_ids.includes(id) 
        ? prev.task_ids.filter(x => x !== id) 
        : [...prev.task_ids, id]
    }));
  };

  const handleToggleCrop = (id) => {
    setFormData(prev => ({
      ...prev,
      crop_ids: prev.crop_ids.includes(id) 
        ? prev.crop_ids.filter(x => x !== id) 
        : [...prev.crop_ids, id]
    }));
  };

  const handleToggleDay = (day) => {
    const current = formData.availability.available_days || [];
    const updated = current.includes(day)
      ? current.filter(d => d !== day)
      : [...current, day];
    setFormData(prev => ({
      ...prev,
      availability: { ...prev.availability, available_days: updated }
    }));
  };

  const addOperation = () => {
    if (equipmentList.length === 0) return;
    setFormData(prev => ({
      ...prev,
      equipment_operations: [
        ...prev.equipment_operations,
        {
          equipment_id: equipmentList[0].id,
          proficiency_level: 'Skilled',
          has_license: false,
          license_number: '',
          years_operating: 1.0
        }
      ]
    }));
  };

  const removeOperation = (index) => {
    setFormData(prev => ({
      ...prev,
      equipment_operations: prev.equipment_operations.filter((_, i) => i !== index)
    }));
  };

  const addOwnership = () => {
    if (equipmentList.length === 0) return;
    setFormData(prev => ({
      ...prev,
      equipment_ownerships: [
        ...prev.equipment_ownerships,
        {
          equipment_id: equipmentList[0].id,
          ownership_type: 'Sole Owner',
          make_model: 'Mahindra / VST Implement',
          year_of_manufacture: 2023,
          available_for_hire: true
        }
      ]
    }));
  };

  const removeOwnership = (index) => {
    setFormData(prev => ({
      ...prev,
      equipment_ownerships: prev.equipment_ownerships.filter((_, i) => i !== index)
    }));
  };

  const addCertificate = () => {
    if (formData.newCertInput.trim()) {
      setFormData(prev => ({
        ...prev,
        qualifications_certifications: [...prev.qualifications_certifications, prev.newCertInput.trim()],
        newCertInput: ''
      }));
    }
  };

  const removeCertificate = (index) => {
    setFormData(prev => ({
      ...prev,
      qualifications_certifications: prev.qualifications_certifications.filter((_, i) => i !== index)
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaveSuccess(false);

    try {
      const payload = {
        name: formData.name.trim(),
        profile_photo: formData.profile_photo?.trim() || null,
        mobile_number: formData.mobile_number.trim(),
        village: formData.village.trim(),
        district: formData.district.trim(),
        state: formData.state.trim(),
        years_of_experience: parseFloat(formData.years_of_experience) || 0,
        expected_wage: formData.expected_wage.trim(),
        preferred_working_distance: parseInt(formData.preferred_working_distance) || 15,
        qualifications_certifications: formData.qualifications_certifications,
        work_categories: formData.work_categories,
        bio: formData.bio?.trim() || null,
        is_crew_leader: formData.is_crew_leader,
        crew_size: parseInt(formData.crew_size) || 1,
        skill_ids: formData.skill_ids,
        task_ids: formData.task_ids,
        crop_ids: formData.crop_ids,
        equipment_operations: formData.equipment_operations.map(op => ({
          equipment_id: parseInt(op.equipment_id),
          proficiency_level: op.proficiency_level,
          has_license: Boolean(op.has_license),
          license_number: op.license_number || null,
          years_operating: parseFloat(op.years_operating) || 1.0
        })),
        equipment_ownerships: formData.equipment_ownerships.map(own => ({
          equipment_id: parseInt(own.equipment_id),
          ownership_type: own.ownership_type,
          make_model: own.make_model || null,
          year_of_manufacture: own.year_of_manufacture ? parseInt(own.year_of_manufacture) : null,
          available_for_hire: Boolean(own.available_for_hire)
        })),
        availability: formData.availability,
        experiences: formData.experiences
      };

      const updated = await api.updateWorkerProfile(payload);
      setProfile(updated);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setError(err.message || 'Failed to persist worker profile.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <p className="text-sm font-bold text-forest-800">Loading Agricultural Worker Profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <DashboardNavigation role="worker" activeItem="profile" />
      <div className="px-4 py-8 pb-24 sm:px-6 md:pb-8 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Navigation & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/worker/dashboard"
              className="inline-flex min-h-12 items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-fresh-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </Link>
            <LanguageSelector />
          </div>

          {!isEditing ? (
            <Button
              variant="accent"
              size="sm"
              icon={Edit3}
              onClick={() => setIsEditing(true)}
            >
              Edit Worker Profile
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              icon={X}
              onClick={() => {
                setIsEditing(false);
                loadAllData();
              }}
            >
              Cancel
            </Button>
          )}
        </div>

        {/* Alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-fresh-100 border border-fresh-300 text-fresh-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-fresh-600" />
            <span>Worker profile, operating certifications, and equipment access saved to database!</span>
          </div>
        )}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-card border border-forest-100 overflow-hidden">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-forest-800 via-forest-700 to-fresh-700 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-forest-600 border-2 border-fresh-400 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
                {profile?.profile_photo ? (
                  <img src={profile.profile_photo} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <Users className="w-10 h-10 text-fresh-300" />
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-forest-900 text-fresh-300 inline-block mb-1">
                  {profile?.is_crew_leader ? `Crew Leader (${profile.crew_size} Workers)` : 'Skilled Agricultural Specialist'}
                </span>
                <h1 className="text-2xl font-black">{profile?.name}</h1>
                <p className="text-xs text-stone-200 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-fresh-400" />
                  <span>{profile?.village}, {profile?.district}, {profile?.state}</span>
                </p>
              </div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-xs text-stone-200 block">Expected Wage Rate</span>
              <strong className="text-lg text-white font-extrabold">{profile?.expected_wage}</strong>
              <span className="text-[11px] text-fresh-200 block mt-0.5 font-medium">
                Radius: {profile?.preferred_working_distance} km
              </span>
            </div>
          </div>

          {isEditing ? (
            /* ================= EDIT MODE ================= */
            <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-8">
              
              {/* Section 1: Basic Info */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-forest-900 border-b border-stone-100 pb-2">
                  1. Basic Information & Wage Expectations
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">{t('legalName')} *</label>
                    <div className="flex items-start gap-2">
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="min-h-12 min-w-0 flex-1 px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                      />
                      <VoiceInputButton
                        onTranscript={(name) => setFormData((previous) => ({ ...previous, name }))}
                        label={t('legalName')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">{t('mobile')} *</label>
                    <div className="flex items-start gap-2">
                      <input
                        type="tel"
                        required
                        value={formData.mobile_number}
                        onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                        className="min-h-12 min-w-0 flex-1 px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                      />
                      <VoiceInputButton
                        onTranscript={(mobile_number) => setFormData((previous) => ({ ...previous, mobile_number }))}
                        label={t('mobile')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Expected Wage *</label>
                    <input
                      type="text"
                      required
                      value={formData.expected_wage}
                      onChange={(e) => setFormData({ ...formData, expected_wage: e.target.value })}
                      placeholder="e.g. ₹600 / day"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">{t('village')} *</label>
                    <div className="flex items-start gap-2">
                      <input
                        type="text"
                        required
                        value={formData.village}
                        onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                        className="min-h-12 min-w-0 flex-1 px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                      />
                      <VoiceInputButton
                        onTranscript={(village) => setFormData((previous) => ({ ...previous, village }))}
                        label={t('village')}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">District (Karnataka) *</label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                    >
                      {karnatakaDistricts.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Experience (Years)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.years_of_experience}
                      onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Bio / Profile Summary</label>
                  <div className="flex items-start gap-2">
                    <textarea
                      rows={2}
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Describe your primary field skills, crops, and regions worked..."
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-fresh-500"
                    />
                    <VoiceInputButton
                      onTranscript={(bio) => setFormData((previous) => ({ ...previous, bio }))}
                      label="Profile summary"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Skills, Tasks, Crops */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-forest-900 border-b border-stone-100 pb-2">
                  2. Agricultural Skills & Crops (Karnataka Catalog)
                </h3>

                <fieldset>
                  <legend className="mb-2 text-sm font-bold text-stone-700">{t('workCategories')}</legend>
                  <p className="mb-3 text-sm text-stone-600">{t('selectMultipleActivities')}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {agriculturalCategories.map(([value, labelKey]) => {
                      const selected = formData.work_categories.includes(value);
                      return (
                        <label key={value} className="flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-forest-900 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => setFormData((current) => ({
                              ...current,
                              work_categories: selected
                                ? current.work_categories.filter((item) => item !== value)
                                : [...current.work_categories, value]
                            }))}
                            className="h-5 w-5 shrink-0 rounded border-stone-300 text-forest-700 focus:ring-forest-600"
                          />
                          <span>{t(labelKey)}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-2">
                    {t('skillsHelp')}
                  </label>
                  <p className="mb-3 text-sm text-stone-600">{t('skillsTitle')}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {skillsList.map(s => {
                      const isSelected = formData.skill_ids.includes(s.id);
                      const visual = skillVisuals.find(({ match }) => s.name.toLowerCase().includes(match));
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleToggleSkill(s.id)}
                          aria-pressed={isSelected}
                          className={`min-h-28 p-4 rounded-2xl text-sm font-bold transition-all border flex flex-col items-center justify-center gap-2 text-center ${
                            isSelected 
                              ? 'bg-forest-700 text-white border-forest-800 shadow-md ring-2 ring-fresh-400'
                              : 'bg-stone-50 text-stone-800 border-stone-200 hover:border-forest-300'
                          }`}
                        >
                          <span className="text-3xl" aria-hidden="true">{visual?.emoji || '🌱'}</span>
                          <span>{visual ? t(visual.key) : s.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-2">
                    Crop Experience (Crops you have harvested or worked on):
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {cropsList.map(c => {
                      const isSelected = formData.crop_ids.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleToggleCrop(c.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                            isSelected 
                              ? 'bg-fresh-600 text-white border-fresh-700 shadow-xs'
                              : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-fresh-300'
                          }`}
                        >
                          {isSelected && '🌾 '}
                          {c.name} {c.local_kannada_name && `(${c.local_kannada_name})`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* IMPORTANT: Section 3: Equipment Operating Ability (Ability) */}
              <div className="space-y-4 p-5 rounded-2xl bg-forest-50/60 border border-forest-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-forest-900 flex items-center gap-2">
                      <Tractor className="w-4 h-4 text-forest-700" />
                      <span>Equipment Operating Ability (What machinery can you operate?)</span>
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Stored independently from ownership. Indicates machinery driving/operating capability.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={Plus}
                    onClick={addOperation}
                  >
                    Add Operating Skill
                  </Button>
                </div>

                {formData.equipment_operations.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">No equipment operating abilities added yet.</p>
                ) : (
                  <div className="space-y-3">
                    {formData.equipment_operations.map((op, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white border border-forest-100 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-5">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">Equipment</label>
                          <select
                            value={op.equipment_id}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              const copy = [...formData.equipment_operations];
                              copy[idx].equipment_id = val;
                              setFormData({ ...formData, equipment_operations: copy });
                            }}
                            className="w-full text-xs font-semibold p-1.5 rounded-lg border border-stone-200"
                          >
                            {equipmentList.map(eq => (
                              <option key={eq.id} value={eq.id}>{eq.name} ({eq.category})</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">Proficiency</label>
                          <select
                            value={op.proficiency_level}
                            onChange={(e) => {
                              const copy = [...formData.equipment_operations];
                              copy[idx].proficiency_level = e.target.value;
                              setFormData({ ...formData, equipment_operations: copy });
                            }}
                            className="w-full text-xs font-semibold p-1.5 rounded-lg border border-stone-200"
                          >
                            <option value="Beginner">Beginner</option>
                            <option value="Skilled">Skilled</option>
                            <option value="Expert / Master">Expert / Master</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">License No (Optional)</label>
                          <input
                            type="text"
                            value={op.license_number}
                            placeholder="e.g. KA-17-HTR"
                            onChange={(e) => {
                              const copy = [...formData.equipment_operations];
                              copy[idx].license_number = e.target.value;
                              copy[idx].has_license = Boolean(e.target.value.trim());
                              setFormData({ ...formData, equipment_operations: copy });
                            }}
                            className="w-full text-xs p-1.5 rounded-lg border border-stone-200"
                          />
                        </div>

                        <div className="sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeOperation(idx)}
                            className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* IMPORTANT: Section 4: Equipment Ownership or Access (Possession) */}
              <div className="space-y-4 p-5 rounded-2xl bg-fresh-50/60 border border-fresh-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-forest-900 flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-fresh-700" />
                      <span>Equipment Ownership or Access (What machinery do you own or bring?)</span>
                    </h3>
                    <p className="text-[11px] text-stone-500">
                      Stored independently from operating skill. Specifies ownership, rental access, or family equipment.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="accent"
                    size="sm"
                    icon={Plus}
                    onClick={addOwnership}
                  >
                    Add Equipment Access
                  </Button>
                </div>

                {formData.equipment_ownerships.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">No equipment ownership or access listed.</p>
                ) : (
                  <div className="space-y-3">
                    {formData.equipment_ownerships.map((own, idx) => (
                      <div key={idx} className="p-3.5 rounded-xl bg-white border border-fresh-200 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                        <div className="sm:col-span-5">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">Equipment Type</label>
                          <select
                            value={own.equipment_id}
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              const copy = [...formData.equipment_ownerships];
                              copy[idx].equipment_id = val;
                              setFormData({ ...formData, equipment_ownerships: copy });
                            }}
                            className="w-full text-xs font-semibold p-1.5 rounded-lg border border-stone-200"
                          >
                            {equipmentList.map(eq => (
                              <option key={eq.id} value={eq.id}>{eq.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">Ownership Type</label>
                          <select
                            value={own.ownership_type}
                            onChange={(e) => {
                              const copy = [...formData.equipment_ownerships];
                              copy[idx].ownership_type = e.target.value;
                              setFormData({ ...formData, equipment_ownerships: copy });
                            }}
                            className="w-full text-xs font-semibold p-1.5 rounded-lg border border-stone-200"
                          >
                            <option value="Sole Owner">Sole Owner</option>
                            <option value="Family Owned">Family Owned</option>
                            <option value="Cooperative Access">Cooperative Access</option>
                            <option value="Rental Access">Rental Access</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold uppercase text-stone-400">Model / Note</label>
                          <input
                            type="text"
                            value={own.make_model}
                            placeholder="e.g. Mahindra 575 DI (2023)"
                            onChange={(e) => {
                              const copy = [...formData.equipment_ownerships];
                              copy[idx].make_model = e.target.value;
                              setFormData({ ...formData, equipment_ownerships: copy });
                            }}
                            className="w-full text-xs p-1.5 rounded-lg border border-stone-200"
                          />
                        </div>

                        <div className="sm:col-span-1 text-right">
                          <button
                            type="button"
                            onClick={() => removeOwnership(idx)}
                            className="p-1.5 text-stone-400 hover:text-red-600 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 5: Availability */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-forest-900 border-b border-stone-100 pb-2">
                  5. Availability & Schedule
                </h3>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-2">Available Days:</label>
                  <div className="flex flex-wrap gap-2">
                    {daysOfWeek.map(day => {
                      const isSel = (formData.availability.available_days || []).includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => handleToggleDay(day)}
                          className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors ${
                            isSel ? 'bg-forest-700 text-white border-forest-800' : 'bg-stone-50 text-stone-600 border-stone-200'
                          }`}
                        >
                          {isSel && '✓ '} {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Shift Preference</label>
                    <select
                      value={formData.availability.shift_preference}
                      onChange={(e) => setFormData({
                        ...formData,
                        availability: { ...formData.availability, shift_preference: e.target.value }
                      })}
                      className="w-full text-xs p-2 rounded-xl border border-stone-200"
                    >
                      <option value="Full Day (8 hrs)">Full Day (8 hrs)</option>
                      <option value="Morning Shift (6 AM - 12 PM)">Morning Shift (6 AM - 12 PM)</option>
                      <option value="Evening Shift">Evening Shift</option>
                      <option value="Flexible">Flexible</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">Max Travel Distance (km)</label>
                    <input
                      type="number"
                      value={formData.preferred_working_distance}
                      onChange={(e) => setFormData({ ...formData, preferred_working_distance: e.target.value })}
                      className="w-full text-xs p-2 rounded-xl border border-stone-200"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-stone-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Save}
                >
                  Save Profile to Database
                </Button>
              </div>

            </form>
          ) : (
            /* ================= VIEW MODE ================= */
            <div className="p-6 sm:p-8 space-y-8">
              
              {/* Quick Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">Experience</span>
                  <strong className="text-lg text-forest-900 block mt-0.5">
                    {profile?.years_of_experience} Years
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">Expected Wage</span>
                  <strong className="text-base text-fresh-700 block mt-0.5">
                    {profile?.expected_wage}
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">Travel Radius</span>
                  <strong className="text-base text-forest-900 block mt-0.5">
                    {profile?.preferred_working_distance} km
                  </strong>
                </div>
                <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                  <span className="text-[10px] font-bold uppercase text-stone-500 block">Squad Role</span>
                  <strong className="text-base text-forest-900 block mt-0.5">
                    {profile?.is_crew_leader ? `Lead (${profile.crew_size})` : 'Individual Specialist'}
                  </strong>
                </div>
              </div>

              {/* Agricultural Skills */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-fresh-600" />
                  <span>Agricultural Skills & Activities</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(profile?.work_categories || []).map((category) => (
                    <span key={category} className="px-3 py-1.5 rounded-xl bg-fresh-50 text-forest-800 text-xs font-bold border border-fresh-200">
                      ✓ {t(agriculturalCategories.find(([value]) => value === category)?.[1] || category)}
                    </span>
                  ))}
                  {(profile?.skills || []).map(s => (
                    <span key={s.id} className="px-3 py-1.5 rounded-xl bg-forest-50 text-forest-800 text-xs font-bold border border-forest-200">
                      ✓ {s.name} {s.kannada_name && `(${s.kannada_name})`}
                    </span>
                  ))}
                  {(profile?.skills || []).length === 0 && (
                    <span className="text-xs text-stone-400 italic">No skills selected yet. Click Edit Profile to add.</span>
                  )}
                </div>
              </div>

              {/* Crop Experience */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-forest-900 mb-3">
                  Crop Harvesting & Field Experience
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(profile?.crop_experience || []).map(c => (
                    <span key={c.id} className="px-3 py-1 rounded-xl bg-fresh-50 text-fresh-800 text-xs font-bold border border-fresh-200">
                      🌾 {c.name} {c.local_kannada_name && `(${c.local_kannada_name})`}
                    </span>
                  ))}
                </div>
              </div>

              {/* IMPORTANT: Section 1 - Equipment Operating Ability (What machinery can you operate?) */}
              <div className="p-5 rounded-2xl bg-forest-50/70 border border-forest-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-forest-900 flex items-center gap-2">
                    <Tractor className="w-4 h-4 text-forest-700" />
                    <span>Equipment Operating Ability (Machinery you can drive / operate)</span>
                  </h3>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-forest-200 text-forest-800">
                    Operation Skill
                  </span>
                </div>
                
                {(profile?.equipment_operating_skills || []).length === 0 ? (
                  <p className="text-xs text-stone-500 italic">No equipment operating skills recorded.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.equipment_operating_skills.map(op => (
                      <div key={op.id} className="p-3 rounded-xl bg-white border border-forest-100 flex items-start justify-between">
                        <div>
                          <strong className="text-xs text-forest-900 block">{op.equipment_name}</strong>
                          <span className="text-[11px] text-stone-500 block">Proficiency: {op.proficiency_level}</span>
                          {op.has_license && (
                            <span className="text-[10px] font-semibold text-fresh-700 block mt-0.5">
                              License: {op.license_number || 'Verified Driver'}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-forest-700 bg-forest-50 px-2 py-1 rounded">
                          {op.years_operating} yrs exp
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* IMPORTANT: Section 2 - Equipment Ownership / Access (What machinery do you own or access?) */}
              <div className="p-5 rounded-2xl bg-fresh-50/70 border border-fresh-200 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-forest-900 flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-fresh-700" />
                    <span>Equipment Ownership or Access (Machinery you possess or bring)</span>
                  </h3>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-fresh-200 text-fresh-800">
                    Ownership / Access
                  </span>
                </div>

                {(profile?.equipment_ownership_and_access || []).length === 0 ? (
                  <p className="text-xs text-stone-500 italic">No owned machinery or equipment access listed.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.equipment_ownership_and_access.map(own => (
                      <div key={own.id} className="p-3 rounded-xl bg-white border border-fresh-200 flex items-start justify-between">
                        <div>
                          <strong className="text-xs text-forest-900 block">{own.equipment_name}</strong>
                          <span className="text-[11px] text-stone-600 block">{own.make_model || 'Standard Machinery'}</span>
                          <span className="text-[10px] font-bold text-fresh-700 block mt-0.5">
                            Status: {own.ownership_type} {own.available_for_hire ? '• Ready for deployment' : ''}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Availability */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Weekly Schedule & Working Days
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(profile?.availability?.available_days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']).map(day => (
                    <span key={day} className="px-2.5 py-1 rounded-lg bg-cream-200 text-forest-900 text-xs font-semibold">
                      {day}
                    </span>
                  ))}
                  <span className="px-2.5 py-1 rounded-lg bg-forest-100 text-forest-800 text-xs font-bold ml-2">
                    Shift: {profile?.availability?.shift_preference || 'Full Day'}
                  </span>
                </div>
              </div>

              {/* Qualifications */}
              {(profile?.qualifications_certifications || []).length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Certifications & Training
                  </h3>
                  <div className="space-y-1.5">
                    {profile.qualifications_certifications.map((cert, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-stone-700">
                        <Award className="w-4 h-4 text-fresh-600 shrink-0" />
                        <span>{cert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bio */}
              {profile?.bio && (
                <div className="pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-bold uppercase text-stone-500 mb-1">Worker Bio</h4>
                  <p className="text-sm text-stone-700 leading-relaxed">{profile.bio}</p>
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default WorkerProfilePage;
