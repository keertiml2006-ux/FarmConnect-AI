import React, { useState } from 'react';
import { 
  Sprout, 
  Sparkles, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Heart,
  Globe,
  Wheat,
  Tractor
} from 'lucide-react';
import { contactDetails } from '../../data/landingData';

export const Footer = ({ onOpenAuth }) => {
  const [subscribed, setSubscribed] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const navPlatform = [
    { name: 'AI Worker Matching', href: '#features' },
    { name: 'Crop Job Posting', href: '#features' },
    { name: 'Group Labour Squads', href: '#features' },
    { name: 'Equipment & Harvesters', href: '#features' },
    { name: 'Escrow Wage Settlement', href: '#features' },
  ];

  const navCompany = [
    { name: 'About FarmConnect AI', href: '#about' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Farmer Benefits', href: '#benefits' },
    { name: 'Worker Welfare', href: '#benefits' },
    { name: 'Contact & Extension Centers', href: '#contact' },
  ];

  return (
    <footer className="bg-forest-900 text-stone-300 pt-16 pb-12 border-t border-forest-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-forest-800/80">
          
          {/* Brand Column (2 cols wide) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-forest-700 border border-forest-600 flex items-center justify-center text-white shadow-md">
                <div className="relative">
                  <Sprout className="w-6 h-6 text-fresh-400" />
                  <Sparkles className="w-3 h-3 text-white absolute -top-1 -right-1" />
                </div>
              </div>
              <span className="text-2xl font-extrabold text-white tracking-tight">
                FarmConnect<span className="text-fresh-400 font-black">.AI</span>
              </span>
            </div>

            <p className="text-stone-300 text-sm leading-relaxed max-w-sm">
              Empowering farmers and agricultural workers through intelligent task-based matching, transparent escrow wage management, and on-demand machinery coordination.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-fresh-300">
              <span className="inline-flex items-center gap-1 bg-forest-800 px-3 py-1 rounded-full border border-forest-700">
                <ShieldCheck className="w-3.5 h-3.5 text-fresh-400" />
                Verified Labor Pools
              </span>
              <span className="inline-flex items-center gap-1 bg-forest-800 px-3 py-1 rounded-full border border-forest-700">
                <Tractor className="w-3.5 h-3.5 text-fresh-400" />
                Operator Guaranteed
              </span>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-3">
              <span className="text-xs font-semibold text-stone-300 uppercase tracking-wider block mb-2">
                AgriTech Insights & Seasonal Reports
              </span>
              <form onSubmit={handleSubscribe} className="flex max-w-md gap-2">
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="bg-forest-800 border border-forest-700 rounded-xl px-3.5 py-2 text-xs md:text-sm text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-fresh-400 flex-1"
                />
                <button
                  type="submit"
                  className="bg-fresh-500 hover:bg-fresh-600 text-white font-semibold px-4 py-2 rounded-xl text-xs md:text-sm transition-colors flex items-center gap-1 shrink-0"
                >
                  Join
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
              {subscribed && (
                <p className="mt-2 text-xs text-fresh-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-fresh-400" />
                  Thank you! You'll receive our monthly harvest & labor updates.
                </p>
              )}
            </div>
          </div>

          {/* Quick Platform Links */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Platform Features
            </h4>
            <ul className="space-y-2 text-sm">
              {navPlatform.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-stone-300 hover:text-fresh-400 transition-colors inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Benefits */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Ecosystem
            </h4>
            <ul className="space-y-2 text-sm">
              {navCompany.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-stone-300 hover:text-fresh-400 transition-colors inline-block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
              <li>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-stone-300 hover:text-fresh-400 transition-colors text-left"
                >
                  Member Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-sm uppercase tracking-wider">
              Direct Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-300">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-fresh-400 shrink-0 mt-0.5" />
                <span>{contactDetails.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-fresh-400 shrink-0" />
                <span>{contactDetails.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-fresh-400 shrink-0" />
                <span>{contactDetails.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-fresh-400 shrink-0 mt-0.5" />
                <span>{contactDetails.hours}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>© {new Date().getFullYear()} FarmConnect AI Inc. All rights reserved.</p>
            <span className="hidden sm:inline text-forest-700">•</span>
            <p className="text-stone-400">
              Note: All metric figures shown on this landing page are designated demo figures for preview.
            </p>
          </div>

          <div className="flex items-center gap-5">
            <a href="#about" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#about" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#contact" className="hover:text-white transition-colors">Emergency Support</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
