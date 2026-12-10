import React, { useState } from 'react';
import { 
  Users, 
  Briefcase, 
  Search, 
  MapPin, 
  Sparkles, 
  ShieldCheck, 
  Tractor, 
  CheckCircle2, 
  ArrowRight,
  ChevronRight,
  Sprout
} from 'lucide-react';
import Button from '../common/Button';
import Badge from '../common/Badge';

export const Hero = ({ onOpenAuth }) => {
  const [selectedTask, setSelectedTask] = useState('Paddy & Wheat Harvesting');
  const [selectedLocation, setSelectedLocation] = useState('Punjab / Haryana Belt');
  const [selectedCrewSize, setSelectedCrewSize] = useState('5-15 Workers (Squad)');
  const [quickMatchResult, setQuickMatchResult] = useState(null);

  const handleQuickMatch = (e) => {
    e.preventDefault();
    setQuickMatchResult({
      count: 24,
      availableToday: 18,
      avgRate: '$26 / day',
      eta: 'Deployment within 3 hrs'
    });
  };

  return (
    <section id="home" className="relative pt-28 pb-16 md:pt-36 md:pb-24 overflow-hidden">
      
      {/* Background with Agricultural Image & Multi-layer Gradients */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2000&q=80"
          alt="Lush agricultural farmland with green crops"
          className="w-full h-full object-cover object-center scale-105 transition-transform duration-10000 hover:scale-100"
        />
        {/* Forest green & cream gradient overlays to guarantee perfect text contrast & aesthetic harmony */}
        <div className="absolute inset-0 bg-gradient-to-r from-forest-900/95 via-forest-900/85 to-forest-800/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream-100 via-transparent to-transparent h-32 bottom-0" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Heading, Description, CTA Buttons */}
          <div className="lg:col-span-7 text-white space-y-6">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-forest-800/80 border border-fresh-400/40 px-3.5 py-1.5 rounded-full backdrop-blur-md shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-fresh-400 animate-ping" />
              <Sparkles className="w-4 h-4 text-fresh-400" />
              <span className="text-xs md:text-sm font-semibold text-fresh-100">
                Next-Gen Agri-Workforce Intelligence
              </span>
            </div>

            {/* Main Heading (exact required words included) */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12]">
              Connecting Farmers with the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-fresh-400 to-emerald-200">
                Right Agricultural
              </span>{' '}
              Workforce.
            </h1>

            {/* Exact Description from requirements */}
            <p className="text-lg sm:text-xl text-stone-200 leading-relaxed font-normal max-w-2xl">
              Find skilled agricultural workers, machinery operators and equipment providers through intelligent task-based matching.
            </p>

            {/* CTA Buttons (Exact required buttons) */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <Button
                variant="accent"
                size="lg"
                icon={Users}
                onClick={() => onOpenAuth('register', 'farmer')}
                className="shadow-xl shadow-fresh-600/30 text-white font-bold tracking-wide hover:-translate-y-0.5"
              >
                Find Workers
              </Button>

              <Button
                variant="white"
                size="lg"
                icon={Briefcase}
                onClick={() => onOpenAuth('register', 'worker')}
                className="shadow-xl text-forest-900 font-bold hover:bg-forest-50 hover:-translate-y-0.5"
              >
                Find Agricultural Jobs
              </Button>
            </div>

            {/* Trust Signals */}
            <div className="pt-6 border-t border-forest-700/60 grid grid-cols-3 gap-4 max-w-xl">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-fresh-400 shrink-0" />
                <span className="text-xs text-stone-200 font-medium">100% Verified Profiles</span>
              </div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-fresh-400 shrink-0" />
                <span className="text-xs text-stone-200 font-medium">98.4% Match Accuracy</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-fresh-400 shrink-0" />
                <span className="text-xs text-stone-200 font-medium">Instant Escrow Pay</span>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive AI Matcher Simulation Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 md:p-8 shadow-2xl border border-forest-100 relative overflow-hidden">
              
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-bold">
                    <Sprout className="w-5 h-5 text-forest-700" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-forest-900">
                      Instant Workforce Matcher
                    </h3>
                    <p className="text-xs text-stone-500">Live AI Availability Engine</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-fresh-700 bg-fresh-100 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-fresh-500 animate-pulse" />
                  Live Preview
                </span>
              </div>

              <form onSubmit={handleQuickMatch} className="space-y-4">
                {/* Task Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Agricultural Task / Crop
                  </label>
                  <select
                    value={selectedTask}
                    onChange={(e) => setSelectedTask(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-medium text-stone-800 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    <option>Paddy & Wheat Harvesting</option>
                    <option>Cotton Picking Squad</option>
                    <option>Drone Crop Spraying</option>
                    <option>Combine Harvester with Operator</option>
                    <option>Sugarcane Cutting Team</option>
                    <option>Drip Irrigation Setup</option>
                  </select>
                </div>

                {/* Location Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Farming District / Region
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-medium text-stone-800 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                    >
                      <option>Punjab / Haryana Belt</option>
                      <option>Maharashtra Cotton Region</option>
                      <option>Karnataka Horticultural Zone</option>
                      <option>Uttar Pradesh Sugarcane Belt</option>
                      <option>Madhya Pradesh Soybean Plains</option>
                      <option>Andhra / Telangana Paddy Delta</option>
                    </select>
                  </div>
                </div>

                {/* Crew Size */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Workforce Requirement
                  </label>
                  <select
                    value={selectedCrewSize}
                    onChange={(e) => setSelectedCrewSize(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm font-medium text-stone-800 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    <option>1-4 Individual Specialists</option>
                    <option>5-15 Workers (Squad with Lead)</option>
                    <option>15-40 Workers (Large Harvest Team)</option>
                    <option>Heavy Machinery + Driver Only</option>
                  </select>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  icon={Search}
                  className="w-full justify-center shadow-md font-bold mt-2"
                >
                  Match Available Workforce
                </Button>
              </form>

              {/* Dynamic Match Result Simulation */}
              {quickMatchResult && (
                <div className="mt-5 p-4 rounded-2xl bg-forest-50 border border-forest-200 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-forest-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-fresh-600" />
                      AI Match Recommendation:
                    </span>
                    <span className="text-[10px] font-bold bg-fresh-100 text-fresh-700 px-2 py-0.5 rounded-full">
                      Ready Today
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-2 rounded-lg border border-forest-100">
                      <span className="text-stone-500 block text-[10px]">Crews Found</span>
                      <strong className="text-forest-900 text-sm font-extrabold">{quickMatchResult.count} Verified</strong>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-forest-100">
                      <span className="text-stone-500 block text-[10px]">Est. Wage</span>
                      <strong className="text-forest-900 text-sm font-extrabold">{quickMatchResult.avgRate}</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenAuth('register', 'farmer')}
                    className="mt-3 w-full py-2 bg-forest-700 hover:bg-forest-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1 transition-colors"
                  >
                    Book Verified Crew Now
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
