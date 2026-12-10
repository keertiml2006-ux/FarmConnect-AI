import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Check, Plus, Tractor, X } from 'lucide-react';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import { useAccessibility } from '../../context/AccessibilityContext';
import api from '../../services/api';

const EMPTY_LISTING = {
  name: '',
  equipment_type: '',
  make_model: '',
  description: '',
  charge_amount: '',
  charge_unit: 'day',
  availability_days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  is_available: true
};

const EquipmentProviderDashboard = () => {
  const { t } = useAccessibility();
  const [listings, setListings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(EMPTY_LISTING);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listingRows, requestRows] = await Promise.all([
        api.getEquipmentListings(),
        api.getEquipmentRequests()
      ]);
      setListings(listingRows);
      setRequests(requestRows);
    } catch (loadError) {
      setError(loadError.message || t('assistantError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const toggleDay = (day) => {
    setForm((current) => ({
      ...current,
      availability_days: current.availability_days.includes(day)
        ? current.availability_days.filter((item) => item !== day)
        : [...current.availability_days, day]
    }));
  };

  const saveListing = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await api.createEquipmentListing({
        ...form,
        charge_amount: Number(form.charge_amount),
        make_model: form.make_model.trim() || null,
        description: form.description.trim() || null
      });
      setForm(EMPTY_LISTING);
      setShowForm(false);
      setNotice(t('equipmentSaved'));
      await loadData();
    } catch (saveError) {
      setError(saveError.message || t('assistantError'));
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (listing) => {
    setError('');
    setNotice('');
    try {
      await api.updateEquipmentListing(listing.id, {
        name: listing.name,
        equipment_type: listing.equipment_type,
        make_model: listing.make_model,
        description: listing.description,
        charge_amount: listing.charge_amount,
        charge_unit: listing.charge_unit,
        availability_days: listing.availability_days,
        is_available: !listing.is_available
      });
      await loadData();
    } catch (updateError) {
      setError(updateError.message || t('assistantError'));
    }
  };

  const updateRequest = async (request, status) => {
    setError('');
    setNotice('');
    try {
      await api.updateEquipmentRequest(request.id, status);
      setNotice(t(status === 'Accepted' ? 'requestAccepted' : 'requestRejected'));
      await loadData();
    } catch (updateError) {
      setError(updateError.message || t('assistantError'));
    }
  };

  const days = [
    ['Monday', 'dayMonday'], ['Tuesday', 'dayTuesday'], ['Wednesday', 'dayWednesday'],
    ['Thursday', 'dayThursday'], ['Friday', 'dayFriday'], ['Saturday', 'daySaturday'],
    ['Sunday', 'daySunday']
  ];

  return (
    <div className="min-h-screen bg-cream-100 pb-20 md:pb-8">
      <DashboardNavigation role="equipment_provider" />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-forest-900">{t('equipmentDashboard')}</h1>
            <p className="mt-1 text-stone-600">{t('equipmentSubtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((shown) => !shown)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-forest-700 px-4 py-2 font-bold text-white hover:bg-forest-800 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
          >
            {showForm ? <X className="h-5 w-5" aria-hidden="true" /> : <Plus className="h-5 w-5" aria-hidden="true" />}
            <span>{showForm ? t('cancel') : t('addEquipment')}</span>
          </button>
        </div>

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {notice && <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-green-900">{notice}</p>}

        {showForm && (
          <form onSubmit={saveListing} className="mb-8 grid gap-4 rounded-2xl border border-forest-100 bg-white p-5 shadow-sm sm:grid-cols-2">
            <h2 className="sm:col-span-2 text-lg font-extrabold text-forest-900">{t('addEquipment')}</h2>
            <label className="text-sm font-bold text-stone-700">
              {t('equipmentName')} *
              <input required minLength="2" maxLength="150" value={form.name} onChange={(event) => setField('name', event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
            </label>
            <label className="text-sm font-bold text-stone-700">
              {t('equipmentType')} *
              <input required minLength="2" maxLength="100" value={form.equipment_type} onChange={(event) => setField('equipment_type', event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
            </label>
            <label className="text-sm font-bold text-stone-700">
              {t('equipmentModel')}
              <input maxLength="150" value={form.make_model} onChange={(event) => setField('make_model', event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-bold text-stone-700">
                {t('equipmentCharge')} (₹) *
                <input required type="number" min="1" max="10000000" step="0.01" value={form.charge_amount} onChange={(event) => setField('charge_amount', event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
              </label>
              <label className="text-sm font-bold text-stone-700">
                {t('chargeUnit')}
                <select value={form.charge_unit} onChange={(event) => setField('charge_unit', event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 bg-white px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600">
                  <option value="hour">{t('perHour')}</option>
                  <option value="day">{t('perDay')}</option>
                  <option value="job">{t('perJob')}</option>
                </select>
              </label>
            </div>
            <label className="text-sm font-bold text-stone-700 sm:col-span-2">
              {t('equipmentDescription')}
              <textarea rows="2" maxLength="2000" value={form.description} onChange={(event) => setField('description', event.target.value)} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
            </label>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-bold text-stone-700">{t('equipmentAvailability')}</legend>
              <div className="flex flex-wrap gap-2">
                {days.map(([day, label]) => (
                  <label key={day} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-stone-200 bg-cream-100 px-3 text-sm text-forest-900">
                    <input type="checkbox" checked={form.availability_days.includes(day)} onChange={() => toggleDay(day)} className="h-4 w-4 rounded text-forest-700 focus:ring-forest-600" />
                    {t(label)}
                  </label>
                ))}
              </div>
            </fieldset>
            <button disabled={saving} className="sm:col-span-2 min-h-12 rounded-xl bg-fresh-600 px-4 font-extrabold text-white hover:bg-fresh-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-fresh-600">
              {saving ? t('saving') : t('saveEquipment')}
            </button>
          </form>
        )}

        <section className="mb-8" aria-labelledby="provider-listings-heading">
          <h2 id="provider-listings-heading" className="mb-3 text-xl font-extrabold text-forest-900">{t('equipmentListings')}</h2>
          {loading ? (
            <p role="status" className="rounded-xl bg-white p-5 text-stone-700">{t('loading')}</p>
          ) : listings.length === 0 ? (
            <p className="rounded-xl border border-stone-200 bg-white p-5 text-stone-600">{t('noEquipment')}</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {listings.map((listing) => (
                <article key={listing.id} className="rounded-2xl border border-forest-100 bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="rounded-xl bg-fresh-50 p-3 text-forest-700"><Tractor className="h-6 w-6" aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg font-extrabold text-forest-900">{listing.name}</h3>
                      <p className="text-sm text-stone-600">{listing.equipment_type}{listing.make_model ? ` · ${listing.make_model}` : ''}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${listing.is_available ? 'bg-green-100 text-green-900' : 'bg-stone-100 text-stone-700'}`}>
                      {listing.is_available ? t('available') : t('notAvailable')}
                    </span>
                  </div>
                  {listing.description && <p className="mt-3 text-sm text-stone-700">{listing.description}</p>}
                  <p className="mt-3 font-bold text-forest-800">₹{listing.charge_amount} / {t(listing.charge_unit === 'hour' ? 'perHour' : listing.charge_unit === 'day' ? 'perDay' : 'perJob').toLowerCase()}</p>
                  <button type="button" onClick={() => toggleAvailability(listing)} className="mt-4 min-h-11 rounded-lg border border-forest-300 px-4 font-bold text-forest-800 hover:bg-forest-50 focus:outline-none focus:ring-2 focus:ring-forest-600">
                    {listing.is_available ? t('markUnavailable') : t('markAvailable')}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section id="requests" aria-labelledby="provider-requests-heading">
          <h2 id="provider-requests-heading" className="mb-3 text-xl font-extrabold text-forest-900">{t('bookingRequests')}</h2>
          {loading ? (
            <p role="status" className="rounded-xl bg-white p-5 text-stone-700">{t('loading')}</p>
          ) : requests.length === 0 ? (
            <p className="rounded-xl border border-stone-200 bg-white p-5 text-stone-600">{t('noEquipmentRequests')}</p>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <article key={request.id} className="rounded-2xl border border-forest-100 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-forest-900">{request.equipment_name} · {request.farmer_name}</h3>
                      <p className="mt-1 text-sm text-stone-700">{request.work_date} · {request.start_time} · {request.duration}</p>
                      <p className="text-sm text-stone-700">{t('workLocation')}: {request.work_location}</p>
                      <a className="mt-1 inline-block text-sm font-bold text-forest-700 underline" href={`tel:${request.farmer_mobile}`}>{request.farmer_mobile}</a>
                      {request.message && <p className="mt-2 text-sm text-stone-600">{request.message}</p>}
                    </div>
                    <span className="rounded-full bg-cream-200 px-3 py-1 text-sm font-bold text-forest-900">{request.status}</span>
                  </div>
                  {request.status === 'Pending' && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button type="button" onClick={() => updateRequest(request, 'Accepted')} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-forest-700 px-4 font-bold text-white hover:bg-forest-800">
                        <Check className="h-4 w-4" aria-hidden="true" />{t('accept')}
                      </button>
                      <button type="button" onClick={() => updateRequest(request, 'Rejected')} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 px-4 font-bold text-red-800 hover:bg-red-50">
                        <X className="h-4 w-4" aria-hidden="true" />{t('reject')}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default EquipmentProviderDashboard;
