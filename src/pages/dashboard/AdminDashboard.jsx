import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Users, 
  Sprout, 
  Tractor, 
  Database, 
  Activity, 
  LogOut, 
  AlertCircle,
  Clock,
  Server
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminMetrics = async () => {
      try {
        const data = await api.getAdminDashboard();
        setAdminData(data);
      } catch (err) {
        setError(err.message || 'Failed to load administrative console.');
      } finally {
        setLoading(false);
      }
    };
    fetchAdminMetrics();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/register', { replace: true });
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col">
      <header className="bg-white border-b border-forest-100 shadow-xs sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-900 flex items-center justify-center text-white shadow-xs">
              <ShieldCheck className="w-5 h-5 text-fresh-400" />
            </div>
            <div>
              <span className="text-lg font-black text-forest-900 leading-none block">
                FarmConnect<span className="text-fresh-500">.AI</span>
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-red-600">
                Administrative Terminal
              </span>
            </div>
          </Link>

          <button
            onClick={handleLogout}
            className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 rounded-3xl p-6 sm:p-8 text-white shadow-card">
          <span className="text-xs uppercase tracking-wider font-bold text-fresh-400 bg-forest-800 px-3 py-1 rounded-full">
            Admin Controlled Oversight
          </span>
          <h1 className="text-2xl sm:text-3xl font-black mt-2">
            System Administration & Telemetry
          </h1>
          <p className="text-xs sm:text-sm text-stone-300 mt-1">
            Logged in as {user?.full_name} ({user?.email})
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Telemetry Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Total Users Registered
            </span>
            <div className="text-3xl font-black text-forest-900">
              {adminData?.metrics?.total_users ?? 3}
            </div>
            <span className="text-xs text-stone-500 mt-1 block">Active on platform</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Registered Farmers
            </span>
            <div className="text-3xl font-black text-forest-700">
              {adminData?.metrics?.farmers_count ?? 1}
            </div>
            <span className="text-xs text-stone-500 mt-1 block">Karnataka clusters</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Agricultural Workers
            </span>
            <div className="text-3xl font-black text-fresh-700">
              {adminData?.metrics?.workers_count ?? 1}
            </div>
            <span className="text-xs text-stone-500 mt-1 block">Verified crews & operators</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-forest-100 shadow-soft">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
              Active Database Engine
            </span>
            <div className="text-xl font-bold text-forest-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-fresh-600" />
              <span>{adminData?.metrics?.active_database ?? 'Active'}</span>
            </div>
            <span className="text-xs text-stone-500 mt-1 block">SQLAlchemy ORM</span>
          </div>
        </div>

        {/* Recent Registrations Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-forest-100 shadow-card space-y-4">
          <h3 className="text-lg font-bold text-forest-900">
            Recent Account Registrations (Actual Database Records)
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 text-stone-600 uppercase font-bold tracking-wider border-b border-forest-100">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-700">
                {(adminData?.recent_registrations || []).map((u) => (
                  <tr key={u.id} className="hover:bg-forest-50/40">
                    <td className="py-3 px-4 font-mono">#{u.id}</td>
                    <td className="py-3 px-4 font-bold text-forest-900">{u.name}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                        u.role === 'admin' 
                          ? 'bg-red-100 text-red-800'
                          : u.role === 'farmer' 
                            ? 'bg-forest-100 text-forest-800' 
                            : 'bg-fresh-100 text-fresh-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4">{u.email}</td>
                    <td className="py-3 px-4 font-mono">{u.mobile}</td>
                    <td className="py-3 px-4">{u.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
