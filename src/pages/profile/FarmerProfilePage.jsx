import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  MapPin, 
  Phone, 
  Mail, 
  Edit3, 
  Check, 
  X, 
  Save, 
  ShieldCheck, 
  Layers, 
  Tractor, 
  Droplets, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import DashboardNavigation from '../../components/common/DashboardNavigation';
import LanguageSelector from '../../components/common/LanguageSelector';

export const FarmerProfilePage = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  // Editable form state
  const [formData, setFormData] = useState({
    name: '',
    profile_photo: '',
    mobile_number: '',
    village: '',
    district: '',
    state: 'Karnataka',
    farm_location: '',
    bio: '',
    farm_details: {
      total_acreage: 15,
      soil_type: 'Red Sandy Loam',
      irrigation_type: 'Canal & Drip Irrigation',
      primary_crops: 'Sugarcane, Sona Masoori Paddy',
      machinery_owned: 'Mahindra 45HP Tractor, Power Tiller',
      storage_capacity: '300 Quintals Dry Storage'
    }
  });

  const karnatakaDistricts = [
    'Mandya', 'Haveri', 'Belagavi', 'Dharwad', 'Shivamogga', 
    'Chikkamagaluru', 'Bagalkote', 'Raichur', 'Davanagere', 'Mysuru', 
    'Tumakuru', 'Hassan', 'Kolar', 'Vijayapura'
  ];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getFarmerProfile();
      setProfile(data);
      setFormData({
        name: data.name || '',
        profile_photo: data.profile_photo || '',
        mobile_number: data.mobile_number || '',
        village: data.village || '',
        district: data.district || 'Mandya',
        state: data.state || 'Karnataka',
        farm_location: data.farm_location || '',
        bio: data.bio || '',
        farm_details: {
          total_acreage: data.farm_details?.total_acreage || 15,
          soil_type: data.farm_details?.soil_type || 'Red Sandy Loam',
          irrigation_type: data.farm_details?.irrigation_type || 'Canal & Drip Irrigation',
          primary_crops: Array.isArray(data.farm_details?.primary_crops) 
            ? data.farm_details.primary_crops.join(', ') 
            : data.farm_details?.primary_crops || 'Sugarcane, Sona Masoori Paddy',
          machinery_owned: Array.isArray(data.farm_details?.machinery_owned)
            ? data.farm_details.machinery_owned.join(', ')
            : data.farm_details?.machinery_owned || 'Mahindra 45HP Tractor',
          storage_capacity: data.farm_details?.storage_capacity || '300 Quintals'
        }
      });
    } catch (err) {
      setError(err.message || 'Failed to load farmer profile.');
    } finally {
      setLoading(false);
    }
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
        farm_location: formData.farm_location?.trim() || null,
        bio: formData.bio?.trim() || null,
        farm_details: {
          ...formData.farm_details,
          total_acreage: parseFloat(formData.farm_details.total_acreage) || 0,
          primary_crops: typeof formData.farm_details.primary_crops === 'string'
            ? formData.farm_details.primary_crops.split(',').map(s => s.trim())
            : formData.farm_details.primary_crops,
          machinery_owned: typeof formData.farm_details.machinery_owned === 'string'
            ? formData.farm_details.machinery_owned.split(',').map(s => s.trim())
            : formData.farm_details.machinery_owned
        }
      };

      const updated = await api.updateFarmerProfile(payload);
      setProfile(updated);
      setIsEditing(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setError(err.message || 'Failed to save profile changes.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-100 flex items-center justify-center">
        <p className="text-sm font-bold text-forest-800">Loading Farm Profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-100">
      <DashboardNavigation role="farmer" activeItem="profile" />
      <div className="px-4 py-8 pb-24 sm:px-6 md:pb-8 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Navigation & Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/farmer/dashboard"
              className="inline-flex min-h-12 items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-fresh-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </Link>
            <LanguageSelector />
          </div>

          {!isEditing ? (
            <Button
              variant="primary"
              size="sm"
              icon={Edit3}
              onClick={() => setIsEditing(true)}
            >
              Edit Farm Profile
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={X}
                onClick={() => {
                  setIsEditing(false);
                  fetchProfile();
                }}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>

        {/* Success / Error Alerts */}
        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-fresh-100 border border-fresh-300 text-fresh-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-fresh-600" />
            <span>Farmer profile and land parcel details successfully saved to database!</span>
          </div>
        )}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-3xl shadow-card border border-forest-100 overflow-hidden">
          
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-forest-800 to-forest-700 p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-forest-600 border-2 border-fresh-400 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
                {profile?.profile_photo ? (
                  <img src={profile.profile_photo} alt={profile.name} className="w-full h-full object-cover" />
                ) : (
                  <Sprout className="w-10 h-10 text-fresh-300" />
                )}
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-forest-900 text-fresh-300 inline-block mb-1">
                  Verified Farmer & Landowner
                </span>
                <h1 className="text-2xl font-black">{profile?.name}</h1>
                <p className="text-xs text-stone-200 flex items-center gap-1.5 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-fresh-400" />
                  <span>{profile?.village}, {profile?.district}, {profile?.state}</span>
                </p>
              </div>
              </div>
            </div>

            <div className="text-right sm:text-right">
              <span className="text-xs text-stone-300 block">Registered Mobile</span>
              <strong className="text-sm text-white font-mono">{profile?.mobile_number}</strong>
            </div>
          </div>

          {/* Form or View Mode */}
          {isEditing ? (
            <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-6">
              <h3 className="text-base font-bold text-forest-900 border-b border-stone-100 pb-2">
                Edit Personal & Contact Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile_number}
                    onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Profile Photo URL
                  </label>
                  <input
                    type="url"
                    value={formData.profile_photo}
                    onChange={(e) => setFormData({ ...formData, profile_photo: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Village / Town *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    District (Karnataka) *
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  >
                    {karnatakaDistricts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>
              </div>

              <h3 className="text-base font-bold text-forest-900 border-b border-stone-100 pb-2 pt-4">
                Farm Location & Land Parcel Details
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Exact Farm Location (Survey No, Landmark, Canal Branch)
                  </label>
                  <input
                    type="text"
                    value={formData.farm_location}
                    onChange={(e) => setFormData({ ...formData, farm_location: e.target.value })}
                    placeholder="e.g. Survey No. 84/3, Near North Canal, Pandavapura Taluk - 571434"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                      Total Farmland Acreage (Acres)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={formData.farm_details.total_acreage}
                      onChange={(e) => setFormData({
                        ...formData,
                        farm_details: { ...formData.farm_details, total_acreage: e.target.value }
                      })}
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                      Soil Type
                    </label>
                    <input
                      type="text"
                      value={formData.farm_details.soil_type}
                      onChange={(e) => setFormData({
                        ...formData,
                        farm_details: { ...formData.farm_details, soil_type: e.target.value }
                      })}
                      placeholder="e.g. Red Sandy Loam / Deep Black Soil"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                      Irrigation Type & Source
                    </label>
                    <input
                      type="text"
                      value={formData.farm_details.irrigation_type}
                      onChange={(e) => setFormData({
                        ...formData,
                        farm_details: { ...formData.farm_details, irrigation_type: e.target.value }
                      })}
                      placeholder="e.g. Cauvery Canal + Borewell Drip"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                      Primary Crops Grown (Comma Separated)
                    </label>
                    <input
                      type="text"
                      value={formData.farm_details.primary_crops}
                      onChange={(e) => setFormData({
                        ...formData,
                        farm_details: { ...formData.farm_details, primary_crops: e.target.value }
                      })}
                      placeholder="e.g. Sugarcane Co 86032, Sona Masoori Paddy"
                      className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Farm Bio & Operational History
                  </label>
                  <textarea
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Describe your farming methods, seasonal labor demands, or cooperative ties..."
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-600"
                  />
                </div>
              </div>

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
            <div className="p-6 sm:p-8 space-y-6">
              
              {/* Farm Details Overview */}
              <div>
                <h3 className="text-base font-bold text-forest-900 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-forest-700" />
                  <span>Land Parcel & Farm Characteristics</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                    <span className="text-[11px] font-bold uppercase text-stone-500 block">Total Acreage</span>
                    <strong className="text-lg text-forest-900 block mt-0.5">
                      {profile?.farm_details?.total_acreage ?? 15} Acres
                    </strong>
                  </div>

                  <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                    <span className="text-[11px] font-bold uppercase text-stone-500 block">Soil Characteristics</span>
                    <strong className="text-sm text-forest-900 block mt-0.5">
                      {profile?.farm_details?.soil_type || 'Red Sandy Loam'}
                    </strong>
                  </div>

                  <div className="p-4 rounded-2xl bg-cream-100 border border-forest-100">
                    <span className="text-[11px] font-bold uppercase text-stone-500 block">Irrigation Source</span>
                    <strong className="text-sm text-forest-900 block mt-0.5">
                      {profile?.farm_details?.irrigation_type || 'Canal & Drip System'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Exact Location */}
              <div className="p-5 rounded-2xl bg-forest-50 border border-forest-100 space-y-1">
                <span className="text-[11px] font-bold uppercase text-forest-800 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-fresh-600" />
                  Farm Registered Location:
                </span>
                <p className="text-sm font-semibold text-forest-900">
                  {profile?.farm_location || `${profile?.village}, ${profile?.district}, ${profile?.state}`}
                </p>
              </div>

              {/* Primary Crops */}
              <div>
                <h4 className="text-xs font-bold uppercase text-stone-500 mb-2">
                  Crops Cultivated
                </h4>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(profile?.farm_details?.primary_crops)
                    ? profile.farm_details.primary_crops
                    : (profile?.farm_details?.primary_crops || 'Sugarcane, Sona Masoori Paddy').split(',')
                  ).map((c, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200">
                      🌾 {c.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bio */}
              {profile?.bio && (
                <div className="pt-4 border-t border-stone-100">
                  <h4 className="text-xs font-bold uppercase text-stone-500 mb-1">
                    Farmer Notes & Bio
                  </h4>
                  <p className="text-sm text-stone-700 leading-relaxed">
                    {profile.bio}
                  </p>
                </div>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default FarmerProfilePage;
