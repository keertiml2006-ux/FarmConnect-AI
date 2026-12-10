import React, { useState } from 'react';
import { X, Sprout, Sparkles, CheckCircle2, User, Tractor, Users, Shield, ArrowRight } from 'lucide-react';
import Button from '../common/Button';

export const AuthModal = ({ isOpen, onClose, initialMode = 'login', initialRole = 'farmer' }) => {
  const [mode, setMode] = useState(initialMode); // 'login' or 'register'
  const [role, setRole] = useState(initialRole); // 'farmer', 'worker', 'equipment'
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [villageDistrict, setVillageDistrict] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSuccess(true);
    setSuccessMessage(
      mode === 'login'
        ? `Welcome back! Signed in as a verified ${role.toUpperCase()}.`
        : `Registration received! Welcome to FarmConnect AI as a ${role.toUpperCase()}.`
    );

    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 2000);
  };

  const handleDemoSignIn = (demoRole) => {
    setRole(demoRole);
    setPhoneOrEmail(demoRole === 'farmer' ? 'rajesh.patel@agrifarm.demo' : 'sunita.crew@agrilabor.demo');
    setPassword('demo123456');
    setIsSuccess(true);
    setSuccessMessage(`Demo session loaded for ${demoRole === 'farmer' ? 'Farmer Rajesh Patel' : 'Crew Leader Sunita Bai'}!`);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1800);
  };

  const roles = [
    {
      id: 'farmer',
      title: 'Farmer / Owner',
      desc: 'Looking for skilled workers & machinery',
      icon: Sprout
    },
    {
      id: 'worker',
      title: 'Worker / Crew',
      desc: 'Seeking verified agricultural employment',
      icon: Users
    },
    {
      id: 'equipment',
      title: 'Equipment Provider',
      desc: 'Offering tractors, harvesters & drones',
      icon: Tractor
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Modal Container */}
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-forest-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-forest-800 to-forest-700 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-600/80 border border-forest-500 flex items-center justify-center text-white">
              <Sprout className="w-5 h-5 text-fresh-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                {mode === 'login' ? 'Sign in to FarmConnect AI' : 'Join the Agricultural Network'}
              </h3>
              <p className="text-xs text-fresh-200">
                Intelligent task-based workforce matching
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-forest-200 hover:text-white hover:bg-forest-600/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert */}
        {isSuccess ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-fresh-100 text-fresh-600 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold text-forest-900">Success!</h4>
            <p className="text-sm text-stone-600">{successMessage}</p>
            <p className="text-xs text-stone-400">Redirecting to your dashboard preview...</p>
          </div>
        ) : (
          <div className="p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-xl bg-cream-200 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-white text-forest-800 shadow-xs'
                    : 'text-stone-600 hover:text-forest-700'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                  mode === 'register'
                    ? 'bg-white text-forest-800 shadow-xs'
                    : 'text-stone-600 hover:text-forest-700'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                Select Your Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const isSelected = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`p-3 rounded-2xl border text-left flex flex-col items-start transition-all ${
                        isSelected
                          ? 'border-forest-600 bg-forest-50/70 shadow-xs ring-1 ring-forest-600'
                          : 'border-stone-200 hover:border-forest-200 bg-white'
                      }`}
                    >
                      <div className={`p-1.5 rounded-lg mb-2 ${isSelected ? 'bg-forest-700 text-white' : 'bg-cream-200 text-forest-700'}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-bold text-forest-900 block leading-tight">
                        {r.title}
                      </span>
                      <span className="text-[10px] text-stone-500 line-clamp-1 mt-0.5">
                        {r.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Gurpreet Singh"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Village / District & State
                    </label>
                    <input
                      type="text"
                      required
                      value={villageDistrict}
                      onChange={(e) => setVillageDistrict(e.target.value)}
                      placeholder="e.g. Ludhiana, Punjab"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-600"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Mobile Number or Email
                </label>
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="e.g. +91 98765 43210 or name@farm.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secure password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="w-full justify-center mt-2 shadow-md"
              >
                {mode === 'login' ? 'Sign In Now' : 'Create Free Account'}
              </Button>
            </form>

            {/* Quick Demo Previews */}
            <div className="pt-2 border-t border-stone-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-2 text-center">
                Demo Testing Shortcuts
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoSignIn('farmer')}
                  className="flex-1 text-xs py-1.5 px-2 rounded-lg bg-forest-50 text-forest-800 hover:bg-forest-100 border border-forest-200 font-medium transition-colors text-center"
                >
                  ⚡ Test Farmer Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoSignIn('worker')}
                  className="flex-1 text-xs py-1.5 px-2 rounded-lg bg-fresh-50 text-fresh-700 hover:bg-fresh-100 border border-fresh-200 font-medium transition-colors text-center"
                >
                  ⚡ Test Worker Demo
                </button>
              </div>
            </div>

            <div className="text-center text-xs text-stone-500">
              By proceeding, you agree to FarmConnect AI's Terms of Agricultural Service and Escrow Rules.
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
