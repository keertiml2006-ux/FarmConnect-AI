import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Sprout, 
  Users, 
  Tractor, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Lock, 
  Mail, 
  Phone, 
  MapPin, 
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import Button from '../../components/common/Button';
import LanguageSelector from '../../components/common/LanguageSelector';
import VoiceInputButton from '../../components/common/VoiceInputButton';

export const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');
  const initialRole = ['worker', 'equipment_provider'].includes(requestedRole) ? requestedRole : 'farmer';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Mandya');
  const [state, setState] = useState('Karnataka');
  const [providerBusinessName, setProviderBusinessName] = useState('');
  const [workCategories, setWorkCategories] = useState([]);
  const [expectedWage, setExpectedWage] = useState('550');
  const [availableDays, setAvailableDays] = useState(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
  const [assistedMode, setAssistedMode] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const { language, t, speak } = useAccessibility();
  const navigate = useNavigate();

  const karnatakaDistricts = [
    'Mandya', 'Haveri', 'Belagavi', 'Dharwad', 'Shivamogga', 
    'Chikkamagaluru', 'Bagalkote', 'Raichur', 'Davanagere', 'Mysuru', 
    'Tumakuru', 'Hassan', 'Kolar', 'Vijayapura', 'Kalaburagi', 'Ballari'
  ];
  const activityOptions = [
    ['Ploughing', 'activityPloughing'],
    ['Sowing', 'activitySowing'],
    ['Transplanting', 'activityTransplanting'],
    ['Weeding', 'activityWeeding'],
    ['Spraying', 'activitySpraying'],
    ['Irrigation', 'activityIrrigation'],
    ['Harvesting', 'activityHarvesting'],
    ['Post-harvest processing', 'activityPostHarvest']
  ];
  const dayOptions = [
    ['Monday', 'dayMonday'],
    ['Tuesday', 'dayTuesday'],
    ['Wednesday', 'dayWednesday'],
    ['Thursday', 'dayThursday'],
    ['Friday', 'dayFriday'],
    ['Saturday', 'daySaturday'],
    ['Sunday', 'daySunday']
  ];

  const toggleSelection = (value, current, update) => {
    update(current.includes(value) ? current.filter((item) => item !== value) : [...current, value]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Form Validations
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError(t('errorName'));
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError(t('errorEmail'));
      return;
    }
    const cleanedMobile = mobileNumber.replace(/\D/g, '');
    if (cleanedMobile.length < 10) {
      setError(t('errorMobile'));
      return;
    }
    if (password.length < 6) {
      setError(t('errorPassword'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('errorPasswordMatch'));
      return;
    }
    if (!village.trim()) {
      setError(t('errorVillage'));
      return;
    }
    if (!district.trim()) {
      setError(t('errorDistrict'));
      return;
    }
    if (role === 'equipment_provider' && providerBusinessName.trim().length < 2) {
      setError(t('errorProviderBusinessName'));
      return;
    }
    if (role === 'worker' && workCategories.length === 0) {
      setError(t('errorWorkCategory'));
      return;
    }
    if (role === 'worker' && (!Number.isFinite(Number(expectedWage)) || Number(expectedWage) <= 0)) {
      setError(t('errorExpectedWage'));
      return;
    }
    if (role === 'worker' && availableDays.length === 0) {
      setError(t('errorAvailabilityDays'));
      return;
    }
    if (!agreeTerms) {
      setError(t('errorTerms'));
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        mobile_number: mobileNumber.trim(),
        password,
        village: village.trim(),
        district: district.trim(),
        state: state.trim(),
        preferred_language: language,
        role,
        ...(role === 'worker' && {
          work_categories: workCategories,
          expected_wage: Number(expectedWage),
          available_days: availableDays
        }),
        ...(role === 'equipment_provider' && {
          provider_business_name: providerBusinessName.trim()
        })
      };

      await register(payload);
      speak(t('registrationSuccess'));
      // Explicitly redirect to Login page per Step 1 requirement (never straight to dashboard)
      navigate('/login', {
        replace: true,
        state: {
          registeredMessage: `${t('registrationSuccess')} ${role === 'farmer' ? t('farmer') : role === 'worker' ? t('worker') : t('equipmentProvider')}.`,
          identifier: email.trim().toLowerCase()
        }
      });
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your information.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col items-center py-5 sm:py-7 lg:py-8 relative overflow-x-hidden">
      
      {/* Background Glow */}
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-forest-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-fresh-100/50 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="w-full max-w-3xl mx-auto text-center relative z-10 mb-4 sm:mb-5 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
          <Link to="/" className="inline-flex min-w-0 items-center gap-2 group text-left">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-forest-700 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 text-fresh-400" />
            </div>
            <div>
              <span className="text-lg sm:text-xl font-black text-forest-900 tracking-tight block leading-none">
                FarmConnect<span className="text-fresh-500">.AI</span>
              </span>
              <span className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-stone-500 mt-1">
                Workforce Intelligence
              </span>
            </div>
          </Link>
          <LanguageSelector className="ml-auto shrink-0" />
        </div>
        <h2 className="mt-3 sm:mt-4 text-xl sm:text-2xl font-extrabold text-forest-900 tracking-tight">
          {t('registrationTitle')}
        </h2>
        <p className="mt-1.5 text-sm text-stone-600">
          {t('registrationSubtitle')}
        </p>
      </div>

      {/* Main Registration Card */}
      <div className="w-full max-w-3xl px-4 sm:px-6 relative z-10">
        <div className="bg-white py-5 px-4 sm:py-7 sm:px-7 rounded-2xl sm:rounded-3xl shadow-soft border border-forest-100 space-y-4 sm:space-y-5">
          
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => {
                if (assistedMode) {
                  setAssistedMode(false);
                } else {
                  setAssistedMode(true);
                  setRole('worker');
                  speak(t('assistedHelp'));
                }
              }}
              aria-pressed={assistedMode}
              className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-fresh-300 bg-fresh-50 px-3 py-2.5 text-sm font-extrabold text-forest-900 transition-colors hover:bg-fresh-100 focus:outline-none focus:ring-2 focus:ring-fresh-600"
            >
              <Users className="w-5 h-5" aria-hidden="true" />
              {assistedMode ? t('standardForm') : t('assistedButton')}
            </button>

            {assistedMode ? (
              <div role="status" className="rounded-2xl border border-fresh-200 bg-fresh-50 p-3 sm:p-4 text-left space-y-1.5">
                <h3 className="text-sm font-extrabold text-forest-900">{t('assistedTitle')}</h3>
                <p className="text-sm leading-relaxed text-forest-800">{t('assistedHelp')}</p>
                <p className="text-sm font-bold text-fresh-800">{t('voiceInstructions')}</p>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2 text-center">
                  {t('accountType')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 items-stretch gap-3">
              <button
                type="button"
                onClick={() => setRole('farmer')}
                aria-pressed={role === 'farmer'}
                className={`w-full h-full min-h-32 p-3 sm:p-4 rounded-2xl border text-left flex flex-col items-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 ${
                  role === 'farmer'
                    ? 'border-forest-700 bg-forest-50/80 shadow-md ring-2 ring-forest-600/30'
                    : 'border-stone-200 hover:border-forest-200 bg-stone-50'
                }`}
              >
                <div className={`p-2 rounded-xl mb-2 ${role === 'farmer' ? 'bg-forest-700 text-white' : 'bg-cream-200 text-forest-700'}`}>
                  <Sprout className="w-5 h-5" />
                </div>
                <strong className="text-sm font-extrabold text-forest-900">
                  {t('farmer')}
                </strong>
                <span className="text-xs text-stone-500 mt-0.5">
                  {t('farmerHelp')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('worker')}
                aria-pressed={role === 'worker'}
                className={`w-full h-full min-h-32 p-3 sm:p-4 rounded-2xl border text-left flex flex-col items-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-fresh-600 focus-visible:ring-offset-2 ${
                  role === 'worker'
                    ? 'border-fresh-600 bg-fresh-50/80 shadow-md ring-2 ring-fresh-600/30'
                    : 'border-stone-200 hover:border-fresh-200 bg-stone-50'
                }`}
              >
                <div className={`p-2 rounded-xl mb-2 ${role === 'worker' ? 'bg-fresh-600 text-white' : 'bg-cream-200 text-fresh-700'}`}>
                  <Users className="w-5 h-5" />
                </div>
                <strong className="text-sm font-extrabold text-forest-900">
                  {t('worker')}
                </strong>
                <span className="text-xs text-stone-500 mt-0.5">
                  {t('workerHelp')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRole('equipment_provider')}
                aria-pressed={role === 'equipment_provider'}
                className={`w-full h-full min-h-32 p-3 sm:p-4 rounded-2xl border text-left flex flex-col items-start transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 ${
                  role === 'equipment_provider'
                    ? 'border-forest-700 bg-forest-50/80 shadow-md ring-2 ring-forest-600/30'
                    : 'border-stone-200 hover:border-forest-200 bg-stone-50'
                }`}
              >
                <div className={`p-2 rounded-xl mb-2 ${role === 'equipment_provider' ? 'bg-forest-700 text-white' : 'bg-cream-200 text-forest-700'}`}>
                  <Tractor className="w-5 h-5" aria-hidden="true" />
                </div>
                <strong className="text-sm font-extrabold text-forest-900">
                  {t('equipmentProvider')}
                </strong>
                <span className="text-xs text-stone-500 mt-0.5">
                  {t('equipmentProviderHelp')}
                </span>
              </button>
                </div>
              </div>
            )}
          </div>

          {/* Error Banner */}
          {error && (
            <div role="alert" aria-live="assertive" className="p-3 sm:p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            
            {/* Full Name & Mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="register-full-name" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('legalName')} *
                </label>
                <div className="flex items-start gap-2">
                <input
                  id="register-full-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Devegowda C.K."
                  className="min-h-12 flex-1 min-w-0 px-4 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
                <VoiceInputButton onTranscript={setFullName} label={t('legalName')} />
                </div>
              </div>

              <div>
                <label htmlFor="register-mobile" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('mobile')} *
                </label>
                <div className="flex items-start gap-2">
                <input
                  id="register-mobile"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="e.g. +91 98451 00011"
                  className="min-h-12 flex-1 min-w-0 px-4 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
                <VoiceInputButton onTranscript={setMobileNumber} label={t('mobile')} />
                </div>
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="register-email" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('email')} *
              </label>
              <div className="flex items-start gap-2">
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. devegowda.mandya@farm.com"
                className="min-h-12 flex-1 min-w-0 px-4 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
              <VoiceInputButton onTranscript={setEmail} label={t('email')} />
              </div>
            </div>

            {/* Password & Confirm Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label htmlFor="register-password" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('password')} *
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full min-h-12 px-4 py-2.5 pr-12 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-700 focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="register-confirm-password" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('confirmPassword')} *
                </label>
                <div className="relative">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full min-h-12 px-4 py-2.5 pr-12 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1 inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-700 focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Regional Address Details (Karnataka specific) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
              <div>
                <label htmlFor="register-village" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                  {t('village')} *
                </label>
                <div className="flex items-start gap-2">
                  <input
                    id="register-village"
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder="e.g. Pandavapura"
                    className="min-h-12 flex-1 min-w-0 px-3.5 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                  <VoiceInputButton onTranscript={setVillage} label={t('village')} />
                </div>
              </div>

              <div>
                <label htmlFor="register-district" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('district')} *
                </label>
                <select
                  id="register-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full min-h-12 px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                >
                  {karnatakaDistricts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                  <option value="Other">Other District</option>
                </select>
              </div>

              <div>
                <label htmlFor="register-state" className="block text-xs sm:text-sm font-bold text-stone-700 mb-1">
                {t('state')} *
                </label>
                <div className="flex items-start gap-2">
                  <input
                    id="register-state"
                    type="text"
                    required
                    autoComplete="address-level1"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Karnataka"
                    className="min-h-12 flex-1 min-w-0 px-3.5 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                  <VoiceInputButton onTranscript={setState} label={t('state')} />
                </div>
              </div>
            </div>

            {role === 'equipment_provider' && (
              <div>
                <label htmlFor="provider-business-name" className="block text-sm font-bold text-stone-700 mb-1">
                  {t('providerBusinessName')} *
                </label>
                <div className="flex items-start gap-2">
                  <input
                    id="provider-business-name"
                    type="text"
                    required
                    value={providerBusinessName}
                    onChange={(event) => setProviderBusinessName(event.target.value)}
                    className="min-h-12 flex-1 min-w-0 px-4 py-3 rounded-xl border border-stone-200 text-base bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                  <VoiceInputButton onTranscript={setProviderBusinessName} label={t('providerBusinessName')} />
                </div>
              </div>
            )}

            {role === 'worker' && (
              <section className="rounded-2xl border border-fresh-200 bg-fresh-50/50 p-4 space-y-4" aria-labelledby="worker-details-heading">
                <h3 id="worker-details-heading" className="text-base font-extrabold text-forest-900">
                  {t('workCategories')}
                </h3>
                <p className="text-sm text-stone-600">{t('selectMultipleActivities')}</p>
                <fieldset>
                  <legend className="sr-only">{t('workCategories')}</legend>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {activityOptions.map(([value, labelKey]) => (
                      <label key={value} className="flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-forest-900 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={workCategories.includes(value)}
                          onChange={() => toggleSelection(value, workCategories, setWorkCategories)}
                          className="h-5 w-5 shrink-0 rounded border-stone-300 text-forest-700 focus:ring-forest-600"
                        />
                        <span>{t(labelKey)}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="worker-expected-wage" className="block text-sm font-bold text-stone-700 mb-1">
                      {t('expectedWage')} *
                    </label>
                    <input
                      id="worker-expected-wage"
                      type="number"
                      min="1"
                      max="100000"
                      step="1"
                      required
                      value={expectedWage}
                      onChange={(event) => setExpectedWage(event.target.value)}
                      className="w-full min-h-12 px-4 py-3 rounded-xl border border-stone-200 text-base bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                    />
                  </div>
                  <fieldset>
                    <legend className="block text-sm font-bold text-stone-700 mb-2">{t('availabilityDays')}</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {dayOptions.map(([value, labelKey]) => (
                        <label key={value} className="flex min-h-10 items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-sm text-forest-900 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={availableDays.includes(value)}
                            onChange={() => toggleSelection(value, availableDays, setAvailableDays)}
                            className="h-4 w-4 shrink-0 rounded border-stone-300 text-forest-700 focus:ring-forest-600"
                          />
                          <span>{t(labelKey)}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </section>
            )}

            {/* Terms and Conditions Acceptance */}
            <div className="pt-1">
              <label htmlFor="register-terms" className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  id="register-terms"
                  type="checkbox"
                  required
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-5 h-5 mt-0.5 shrink-0 rounded text-forest-700 focus:ring-forest-600 border-stone-300"
                />
                <span className="text-sm text-stone-700 leading-snug">
                  {t('terms')}
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant={role === 'farmer' ? 'primary' : 'accent'}
              size="md"
              disabled={isSubmitting}
              className="w-full min-h-12 justify-center shadow-sm font-bold mt-2"
            >
              {isSubmitting
                ? t('creatingAccount')
                : role === 'farmer'
                  ? t('registerFarmer')
                  : role === 'worker'
                    ? t('registerWorker')
                    : t('registerProvider')}
            </Button>
          </form>

          {/* Footer */}
          <div className="text-center text-sm text-stone-600 pt-3 border-t border-stone-100">
            {t('signInPrompt')}{' '}
            <Link to="/login" className="font-bold text-forest-700 hover:text-fresh-600 underline">
              {t('signIn')}
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
