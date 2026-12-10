import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CalendarDays, MapPin, Tractor } from 'lucide-react';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const EquipmentMarketplacePage = () => {
  const { t } = useAccessibility();
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [selectedListing, setSelectedListing] = useState(null);
  const [workDate, setWorkDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('');
  const [workLocation, setWorkLocation] = useState([user?.village, user?.district].filter(Boolean).join(', '));
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setListings(await api.getEquipmentListings());
    } catch (loadError) {
      setError(loadError.message || t('assistantError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const submitRequest = async (event) => {
    event.preventDefault();
    if (!selectedListing) return;
    setSending(true);
    setError('');
    setNotice('');
    try {
      await api.createEquipmentRequest({
        listing_id: selectedListing.id,
        work_date: workDate,
        start_time: startTime,
        duration: duration.trim(),
        work_location: workLocation.trim(),
        message: message.trim() || null
      });
      setSelectedListing(null);
      setWorkDate('');
      setStartTime('');
      setDuration('');
      setMessage('');
      setNotice(t('requestSent'));
    } catch (requestError) {
      setError(requestError.message || t('assistantError'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-100 pb-20 md:pb-8">
      <DashboardNavigation role="farmer" activeItem="equipment" />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <h1 className="text-2xl font-extrabold text-forest-900">{t('equipmentMarketplace')}</h1>
          <p className="mt-1 text-stone-600">{t('equipmentSubtitle')}</p>
        </header>

        {error && (
          <div role="alert" className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
        {notice && <p role="status" className="mb-4 rounded-xl border border-green-200 bg-green-50 p-4 text-green-900">{notice}</p>}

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
                    <h2 className="text-lg font-extrabold text-forest-900">{listing.name}</h2>
                    <p className="text-sm text-stone-600">{listing.equipment_type}{listing.make_model ? ` · ${listing.make_model}` : ''}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm font-bold text-forest-800">{listing.provider_name}</p>
                <p className="flex items-center gap-1 text-sm text-stone-600"><MapPin className="h-4 w-4" aria-hidden="true" />{listing.provider_village}, {listing.provider_district}</p>
                {listing.description && <p className="mt-3 text-sm text-stone-700">{listing.description}</p>}
                <p className="mt-3 text-lg font-extrabold text-forest-800">₹{listing.charge_amount} / {t(listing.charge_unit === 'hour' ? 'perHour' : listing.charge_unit === 'day' ? 'perDay' : 'perJob').toLowerCase()}</p>
                <p className="mt-1 text-sm text-stone-600">{t('equipmentAvailability')}: {listing.availability_days.length ? listing.availability_days.join(', ') : t('available')}</p>
                <button
                  type="button"
                  onClick={() => setSelectedListing(listing)}
                  className="mt-4 min-h-12 w-full rounded-xl bg-fresh-600 px-4 font-extrabold text-white hover:bg-fresh-700 focus:outline-none focus:ring-2 focus:ring-fresh-600 focus:ring-offset-2"
                >
                  {t('requestEquipment')}
                </button>
              </article>
            ))}
          </div>
        )}

        {selectedListing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-950/50 p-4" role="presentation" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !sending) setSelectedListing(null);
          }}>
            <form onSubmit={submitRequest} className="my-auto w-full max-w-xl space-y-4 rounded-2xl bg-white p-5 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="equipment-request-title">
              <div>
                <h2 id="equipment-request-title" className="text-xl font-extrabold text-forest-900">{t('requestEquipment')}: {selectedListing.name}</h2>
                <p className="mt-1 text-sm text-stone-600">{selectedListing.provider_name}</p>
              </div>
              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
              <label className="block text-sm font-bold text-stone-700">
                <span className="mb-1 flex items-center gap-2"><CalendarDays className="h-4 w-4" aria-hidden="true" />{t('workDate')} *</span>
                <input required type="date" min={new Date().toISOString().slice(0, 10)} value={workDate} onChange={(event) => setWorkDate(event.target.value)} className="min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-stone-700">
                  {t('startTime')} *
                  <input required type="time" value={startTime} onChange={(event) => setStartTime(event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
                </label>
                <label className="text-sm font-bold text-stone-700">
                  {t('workDuration')} *
                  <input required minLength="2" maxLength="100" value={duration} onChange={(event) => setDuration(event.target.value)} placeholder={t('durationExample')} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
                </label>
              </div>
              <label className="block text-sm font-bold text-stone-700">
                {t('workLocation')} *
                <input required minLength="3" maxLength="255" value={workLocation} onChange={(event) => setWorkLocation(event.target.value)} className="mt-1 min-h-12 w-full rounded-xl border border-stone-300 px-3 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
              </label>
              <label className="block text-sm font-bold text-stone-700">
                {t('requestMessage')}
                <textarea rows="2" maxLength="1000" value={message} onChange={(event) => setMessage(event.target.value)} className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-base font-normal focus:outline-none focus:ring-2 focus:ring-forest-600" />
              </label>
              <div className="flex flex-wrap justify-end gap-2 pt-1">
                <button type="button" disabled={sending} onClick={() => setSelectedListing(null)} className="min-h-11 rounded-xl border border-stone-300 px-4 font-bold text-stone-700 hover:bg-stone-50">{t('cancel')}</button>
                <button type="submit" disabled={sending} className="min-h-11 rounded-xl bg-forest-700 px-5 font-extrabold text-white hover:bg-forest-800 disabled:opacity-60">
                  {sending ? t('sending') : t('sendRequest')}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default EquipmentMarketplacePage;
