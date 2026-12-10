import React, { useState } from 'react';
import { 
  FileEdit, 
  Cpu, 
  UserCheck, 
  CheckCircle, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Tractor, 
  Calendar, 
  MapPin, 
  DollarSign,
  ChevronRight
} from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { howItWorksSteps } from '../../data/landingData';

export const HowItWorks = ({ onOpenAuth }) => {
  const [activeStep, setActiveStep] = useState(0);

  const stepIcons = [FileEdit, Cpu, UserCheck, CheckCircle];

  // Visual interactive simulation data for the active step
  const previewSimulations = [
    {
      title: 'Farmer Job Post Preview',
      badge: 'Step 1 Input',
      details: [
        { label: 'Crop / Operation', val: 'Basmati Paddy • Machine Harvesting' },
        { label: 'Land Area', val: '24 Acres • Loamy Soil' },
        { label: 'Required Crew', val: '12 Harvesters + 1 Combine Operator' },
        { label: 'Wage Structure', val: '$28 / day / worker + Escrow Locked' },
      ],
      note: 'Job posted in 45 seconds via simple mobile interface or voice prompt.'
    },
    {
      title: 'AgriMatch AI Engine Analysis',
      badge: 'Step 2 AI Processing',
      details: [
        { label: 'Weather Forecast', val: 'Dry window: 72 hrs before rain' },
        { label: 'Crop Urgency', val: '94% ripeness score • High priority' },
        { label: 'Proximity Filter', val: 'Scanning verified crews within 18 km' },
        { label: 'Machinery Sync', val: 'GPS-matching Class 5 Harvester' },
      ],
      note: 'AI algorithm generates multi-variable score based on seasonal experience.'
    },
    {
      title: 'Smart Recommendation Feed',
      badge: 'Step 3 Worker Match',
      details: [
        { label: 'Top Candidate', val: 'Rameshwar Harvesting Squad (14 pros)' },
        { label: 'Reliability Rating', val: '4.95 / 5.0 (38 completed jobs)' },
        { label: 'Availability', val: 'Immediate start • Transit arranged' },
        { label: 'Rate Agreement', val: 'Matched at farmer proposed wage' },
      ],
      note: 'Farmers receive top 3 ranked squads with verified background checks.'
    },
    {
      title: 'One-Tap Confirmation & Escrow',
      badge: 'Step 4 Booking Confirmed',
      details: [
        { label: 'Digital Contract', val: '#AGRI-2026-8849 Generated' },
        { label: 'Escrow Vault', val: 'Protected • Released upon check-in' },
        { label: 'Attendance Mode', val: 'Geofenced GPS tracking active' },
        { label: 'Crew Dispatch', val: 'En route • Arriving tomorrow at 6:30 AM' },
      ],
      note: 'Contract digitally locked with zero upfront brokerage middleman fees.'
    }
  ];

  const currentPreview = previewSimulations[activeStep];

  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-cream-100 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 right-0 -mr-40 -mt-40 w-96 h-96 rounded-full bg-forest-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-40 -mb-40 w-96 h-96 rounded-full bg-fresh-100/50 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <SectionHeader
          badge="Intelligent Workflow"
          badgeIcon={Sparkles}
          title="How FarmConnect AI Works"
          subtitle="Four streamlined steps connecting farmland tasks with verified agricultural workforce and machinery in hours, not weeks."
          className="mb-14"
        />

        {/* 4 Interactive Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {howItWorksSteps.map((step, idx) => {
            const Icon = stepIcons[idx];
            const isSelected = activeStep === idx;
            return (
              <div
                key={step.step}
                onClick={() => setActiveStep(idx)}
                className={`cursor-pointer rounded-2xl p-6 transition-all duration-300 relative border ${
                  isSelected
                    ? 'bg-white border-forest-600 shadow-card ring-2 ring-forest-600/30 -translate-y-1.5'
                    : 'bg-white/80 border-forest-100 hover:bg-white hover:border-forest-300 shadow-soft'
                }`}
              >
                {/* Step Number Top Badge */}
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-2xl font-black ${isSelected ? 'text-forest-700' : 'text-stone-300'}`}>
                    {step.step}
                  </span>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-forest-700 text-white' : 'bg-cream-200 text-forest-700'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>

                <span className={`text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full inline-block mb-2 ${
                  isSelected ? 'bg-fresh-100 text-fresh-800' : 'bg-stone-100 text-stone-600'
                }`}>
                  {step.tag}
                </span>

                <h3 className="text-lg font-bold text-forest-900 mb-2 leading-snug">
                  {step.title}
                </h3>

                <p className="text-xs text-stone-600 leading-relaxed mb-4">
                  {step.description}
                </p>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold">
                  <span className={isSelected ? 'text-forest-700' : 'text-stone-400'}>
                    {isSelected ? 'Viewing Simulation' : 'Click to preview'}
                  </span>
                  <ChevronRight className={`w-4 h-4 transition-transform ${isSelected ? 'translate-x-1 text-forest-700' : 'text-stone-300'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Interactive Step Simulation Box */}
        <div className="bg-forest-900 text-white rounded-3xl p-6 md:p-8 lg:p-10 shadow-2xl relative overflow-hidden border border-forest-800">
          <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-fresh-500/10 blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left explanation */}
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-800 border border-forest-700 text-xs text-fresh-400 font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Simulated System Execution</span>
              </div>
              
              <h3 className="text-2xl md:text-3xl font-extrabold text-white">
                {howItWorksSteps[activeStep].title}
              </h3>
              
              <p className="text-sm text-stone-300 leading-relaxed">
                {currentPreview.note}
              </p>

              <div className="pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-fresh-400 mb-2">
                  System Validation Features:
                </h4>
                <ul className="space-y-1.5 text-xs text-stone-200">
                  {howItWorksSteps[activeStep].details.map((detail, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-fresh-400" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onOpenAuth('register', 'farmer')}
                  className="inline-flex items-center gap-2 bg-fresh-500 hover:bg-fresh-600 text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-md"
                >
                  Start This Step Now
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Live Simulation Card UI */}
            <div className="lg:col-span-7">
              <div className="bg-forest-800/90 rounded-2xl p-6 border border-forest-700 backdrop-blur-sm shadow-inner">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-forest-700/80">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-fresh-400" />
                    <span className="text-xs font-mono text-fresh-300">
                      {currentPreview.title}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono uppercase bg-forest-700 px-2 py-0.5 rounded text-fresh-200">
                    {currentPreview.badge}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentPreview.details.map((item, i) => (
                    <div key={i} className="bg-forest-900/80 p-3.5 rounded-xl border border-forest-700/50">
                      <span className="text-[11px] text-stone-400 block font-medium">
                        {item.label}
                      </span>
                      <strong className="text-xs md:text-sm text-white font-bold mt-1 block">
                        {item.val}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-forest-700/60 flex items-center justify-between text-xs text-fresh-300">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-fresh-400" />
                    Encrypted agricultural telemetry & verified identities
                  </span>
                  <span className="font-mono text-[10px] text-stone-400">Step {activeStep + 1} / 4</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;
