import React, { useState } from 'react';
import { 
  Cpu, 
  FileSpreadsheet, 
  Users, 
  Tractor, 
  CalendarCheck, 
  BadgeDollarSign, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  Shield,
  Layers
} from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { featuresData } from '../../data/landingData';

export const FeaturesSection = ({ onOpenAuth }) => {
  const [activeFilter, setActiveFilter] = useState('All');

  const iconComponents = {
    Cpu: Cpu,
    FileSpreadsheet: FileSpreadsheet,
    Users: Users,
    Tractor: Tractor,
    CalendarCheck: CalendarCheck,
    BadgeDollarSign: BadgeDollarSign
  };

  const categories = ['All', 'Core AI', 'Management', 'Workforce', 'Machinery', 'Tracking', 'Finance'];

  const filteredFeatures = activeFilter === 'All' 
    ? featuresData 
    : featuresData.filter(f => f.category === activeFilter);

  return (
    <section id="features" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          badge="Platform Capabilities"
          badgeIcon={Layers}
          title="Engineered for Precision Agriculture"
          subtitle="Explore the 6 core pillars powering intelligent labor allocation, machinery coordination, and reliable farm management."
          className="mb-10"
        />

        {/* Filter Categories */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                activeFilter === cat
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'bg-cream-100 text-stone-600 hover:bg-forest-50 hover:text-forest-800 border border-stone-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 6 Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFeatures.map((feature) => {
            const Icon = iconComponents[feature.iconName] || Sparkles;
            return (
              <div
                key={feature.id}
                className="group bg-cream-50 hover:bg-white rounded-3xl p-7 border border-forest-100 hover:border-fresh-400/60 shadow-soft hover:shadow-hover transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar with Icon and Category Tag */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-13 h-13 w-12 h-12 rounded-2xl bg-forest-700 text-white flex items-center justify-center shadow-md group-hover:bg-fresh-600 group-hover:scale-105 transition-all">
                      <Icon className="w-6 h-6 text-fresh-300 group-hover:text-white" />
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-forest-100 text-forest-800 border border-forest-200">
                      {feature.category}
                    </span>
                  </div>

                  <span className="text-xs font-bold uppercase tracking-wider text-fresh-700 mb-1 block">
                    {feature.subtitle}
                  </span>

                  <h3 className="text-xl font-bold text-forest-900 mb-3 group-hover:text-forest-700 transition-colors">
                    {feature.title}
                  </h3>

                  <p className="text-xs md:text-sm text-stone-600 leading-relaxed mb-6">
                    {feature.description}
                  </p>

                  {/* Highlights Bullet List */}
                  <div className="space-y-2 mb-6 pt-4 border-t border-forest-100/70">
                    {feature.highlights.map((highlight, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs font-medium text-stone-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-fresh-500 shrink-0" />
                        <span>{highlight}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Action */}
                <button
                  onClick={() => onOpenAuth('register', feature.id === 'equipment-rental' ? 'equipment' : 'farmer')}
                  className="w-full pt-3 pb-1 flex items-center justify-between text-xs font-bold text-forest-800 hover:text-fresh-600 transition-colors border-t border-stone-100 group/btn"
                >
                  <span>Experience Feature</span>
                  <ArrowRight className="w-4 h-4 transform group-hover/btn:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Feature Spotlight Callout */}
        <div className="mt-14 bg-gradient-to-r from-forest-800 via-forest-700 to-forest-800 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-fresh-500/30 border border-fresh-400/50 flex items-center justify-center shrink-0">
              <Tractor className="w-6 h-6 text-fresh-300" />
            </div>
            <div>
              <h4 className="text-lg font-bold">
                Need Both Harvesters and Ground Labour Simultaneously?
              </h4>
              <p className="text-xs md:text-sm text-fresh-100">
                Bundle combine harvesters, tractor trolleys, and 15+ labor crews in a single coordinated contract.
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpenAuth('register', 'farmer')}
            className="bg-white hover:bg-cream-100 text-forest-900 font-bold px-6 py-3 rounded-xl text-xs md:text-sm transition-all shadow-md shrink-0 whitespace-nowrap"
          >
            Create Bundle Request
          </button>
        </div>

      </div>
    </section>
  );
};

export default FeaturesSection;
