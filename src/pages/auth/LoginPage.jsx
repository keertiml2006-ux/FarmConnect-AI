import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Sprout, 
  Sparkles, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck,
  Tractor,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';

export const LoginPage = () => {
  const location = useLocation();
  const registeredMessage = location.state?.registeredMessage;
  const initialIdentifier = location.state?.identifier || '';

  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const demoAccounts = import.meta.env.DEV ? [
    {
      label: 'Farmer',
      identifier: import.meta.env.VITE_DEMO_FARMER_IDENTIFIER,
      password: import.meta.env.VITE_DEMO_FARMER_PASSWORD,
      icon: Sprout,
      className: 'border-forest-200 bg-forest-50/70 hover:bg-forest-100 text-forest-800',
      iconClassName: 'text-forest-700',
    },
    {
      label: 'Worker',
      identifier: import.meta.env.VITE_DEMO_WORKER_IDENTIFIER,
      password: import.meta.env.VITE_DEMO_WORKER_PASSWORD,
      icon: Tractor,
      className: 'border-fresh-200 bg-fresh-50/70 hover:bg-fresh-100 text-fresh-800',
      iconClassName: 'text-fresh-700',
    },
    {
      label: 'Administrator',
      identifier: import.meta.env.VITE_DEMO_ADMIN_IDENTIFIER,
      password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD,
      icon: ShieldCheck,
      className: 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-800',
      iconClassName: 'text-stone-700',
    },
  ].filter((account) => account.identifier && account.password) : [];

  const redirectAfterLogin = (role) => {
    const from = location.state?.from?.pathname;
    const isFarmerPath = from && from.startsWith('/farmer');
    const isWorkerPath = from && from.startsWith('/worker');
    const isProviderPath = from && from.startsWith('/provider');
    const isAdminPath = from && from.startsWith('/admin');

    if (from && !from.includes('/login') && !from.includes('/register')) {
      // Only honor previous location if it is compatible with the user's role
      if (role === 'farmer' && (isFarmerPath || (!isWorkerPath && !isAdminPath))) {
        navigate(from, { replace: true });
        return;
      }
      if (role === 'worker' && (isWorkerPath || (!isFarmerPath && !isAdminPath))) {
        navigate(from, { replace: true });
        return;
      }
      if (role === 'equipment_provider' && isProviderPath) {
        navigate(from, { replace: true });
        return;
      }
      if (role === 'admin') {
        navigate(from, { replace: true });
        return;
      }
    }

    // Role-Based Redirection
    if (role === 'farmer') navigate('/farmer/dashboard', { replace: true });
    else if (role === 'worker') navigate('/worker/dashboard', { replace: true });
    else if (role === 'equipment_provider') navigate('/provider/dashboard', { replace: true });
    else if (role === 'admin') navigate('/admin/dashboard', { replace: true });
    else navigate('/register', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError('Please provide your registered email address or mobile number.');
      return;
    }
    if (!password) {
      setError('Please enter your account password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const loggedUser = await login(identifier.trim(), password, rememberMe);
      redirectAfterLogin(loggedUser.role);
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = (demoAccount) => {
    setError('');
    setIdentifier(demoAccount.identifier);
    setPassword(demoAccount.password);
  };

  return (
    <div className="min-h-screen bg-cream-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-forest-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-fresh-100/50 blur-3xl pointer-events-none" />

      {/* Header Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center relative z-10 mb-6">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-12 h-12 rounded-2xl bg-forest-700 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Sprout className="w-7 h-7 text-fresh-400" />
          </div>
          <div className="text-left">
            <span className="text-2xl font-black text-forest-900 tracking-tight block leading-none">
              FarmConnect<span className="text-fresh-500">.AI</span>
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 mt-1 block">
              Workforce Intelligence
            </span>
          </div>
        </Link>
        <h2 className="mt-6 text-2xl md:text-3xl font-extrabold text-forest-900 tracking-tight">
          Welcome back to the farm network
        </h2>
        <p className="mt-2 text-xs md:text-sm text-stone-600">
          Sign in to access your agricultural dashboard and workforce operations
        </p>
      </div>

      {/* Main Card */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0 relative z-10">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl shadow-card border border-forest-100 space-y-6">
          
          {/* Registration Success Banner */}
          {registeredMessage && !error && (
            <div className="p-4 rounded-xl bg-fresh-50 border border-fresh-200 text-forest-900 text-xs flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-fresh-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-forest-900 mb-0.5">Account Created Successfully</span>
                <span>{registeredMessage}</span>
              </div>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email or Mobile Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                Email Address or Mobile Number
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. devagouda@farm.com or +919845100011"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-900 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-forest-700 hover:text-fresh-600 transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-stone-200 text-sm text-stone-900 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-stone-400 hover:text-stone-600 focus:outline-none"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-forest-700 focus:ring-forest-600 border-stone-300"
                />
                <span className="text-xs font-medium text-stone-600">
                  Remember me for 30 days
                </span>
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting}
              className="w-full justify-center shadow-md font-bold mt-2"
            >
              {isSubmitting ? 'Verifying Credentials...' : 'Sign In to Dashboard'}
            </Button>
          </form>

          {demoAccounts.length > 0 && (
            <div className="pt-4 border-t border-stone-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-2 text-center">
                Local Development Demo Accounts
              </span>
              <div className="grid grid-cols-3 gap-2">
                {demoAccounts.map((account) => {
                  const DemoIcon = account.icon;
                  return (
                    <button
                      key={account.label}
                      type="button"
                      onClick={() => handleQuickDemo(account)}
                      className={`p-2 rounded-xl border text-[11px] font-bold text-center transition-all flex flex-col items-center gap-1 ${account.className}`}
                    >
                      <DemoIcon className={`w-3.5 h-3.5 ${account.iconClassName}`} />
                      <span>{account.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer Registration Link */}
          <div className="text-center text-xs text-stone-600 pt-2">
            New to FarmConnect AI?{' '}
            <Link to="/register" className="font-bold text-forest-700 hover:text-fresh-600 underline">
              Create a free account
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;
