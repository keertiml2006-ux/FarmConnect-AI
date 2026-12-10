import React, { useState } from 'react';
import { 
  Sprout, 
  Users, 
  ShieldCheck, 
  TrendingDown, 
  Tractor, 
  CheckCircle2, 
  Wallet, 
  CalendarRange, 
  Award, 
  HeartHandshake,
  ArrowRight,
  Sparkles
} from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { benefitsData } from '../../data/landingData';

export const BenefitsSection = ({ onOpenAuth }) => {
  const [activeTab, setActiveTab] = useState('farmers'); // 'farmers' or 'workers'

  const farmerIcons = [ShieldCheck, TrendingDown, Tractor, CheckCircle2];
  const workerIcons = [Wallet, CalendarRange, Award, HeartHandshake];

  const currentData = activeTab === 'farmers' ? benefitsData.farmers : benefitsData.workers;
  const currentIcons = activeTab === 'farmers' ? farmerIcons : workerIcons;

  return (
    <section id="benefits" className="py-20 md:py-28 bg-cream-100 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          badge="Two-Sided Agricultural Ecosystem"
          badgeIcon={Sparkles}
          title="Tailored Value for Every Stakeholder"
          subtitle="Whether managing vast agricultural acreage or leading a skilled field squad, FarmConnect AI elevates your agricultural productivity and financial security."
          className="mb-10"
        />

        {/* Tab Switcher */}
        <div className="flex justify-center mb-14">
          <div className="bg-white p-1.5 rounded-2xl border border-forest-200/80 shadow-soft inline-flex gap-2">
            <button
              onClick={() => setActiveTab('farmers')}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'farmers'
                  ? 'bg-forest-700 text-white shadow-md'
                  : 'text-stone-600 hover:text-forest-800 hover:bg-forest-50'
              }`}
            >
              <Sprout className="w-4 h-4" />
              <span>For Farmers & Owners</span>
            </button>

            <button
              onClick={() => setActiveTab('workers')}
              className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'workers'
                  ? 'bg-fresh-600 text-white shadow-md'
                  : 'text-stone-600 hover:text-forest-800 hover:bg-forest-50'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>For Workers & Crews</span>
            </button>
          </div>
        </div>

        {/* Dynamic Content Container */}
        <div className="bg-white rounded-3xl p-8 md:p-12 shadow-card border border-forest-100 transition-all duration-300">
          
          {/* Header of Active Role */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-8 mb-10 border-b border-stone-100 gap-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full inline-block mb-2 ${
                activeTab === 'farmers' ? 'bg-forest-100 text-forest-800' : 'bg-fresh-100 text-fresh-800'
              }`}>
                {currentData.badge}
              </span>
              <h3 className="text-2xl md:text-3xl font-extrabold text-forest-900">
                {currentData.title}
              </h3>
              <p className="text-sm md:text-base text-stone-600 mt-1">
                {currentData.subtitle}
              </p>
            </div>

            <button
              onClick={() => onOpenAuth('register', activeTab === 'farmers' ? 'farmer' : 'worker')}
              className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-bold text-white shadow-sm hover:shadow-md transition-all flex items-center gap-2 shrink-0 ${
                activeTab === 'farmers' ? 'bg-forest-700 hover:bg-forest-800' : 'bg-fresh-600 hover:bg-fresh-700'
              }`}
            >
              <span>{activeTab === 'farmers' ? 'Register As Farmer' : 'Register As Worker'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 4 Benefit Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {currentData.points.map((point, index) => {
              const Icon = currentIcons[index];
              return (
                <div
                  key={point.title}
                  className="flex items-start gap-5 p-6 rounded-2xl bg-cream-50 hover:bg-white border border-forest-100/70 hover:border-fresh-300 hover:shadow-md transition-all duration-200"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs ${
                    activeTab === 'farmers' ? 'bg-forest-700' : 'bg-fresh-600'
                  }`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-forest-900 mb-1.5">
                      {point.title}
                    </h4>
                    <p className="text-xs md:text-sm text-stone-600 leading-relaxed">
                      {point.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Banner below cards */}
          <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-cream-200 via-forest-50 to-cream-200 border border-forest-200/70 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-fresh-500 animate-ping" />
              <span className="text-xs sm:text-sm font-bold text-forest-900">
                {activeTab === 'farmers' 
                  ? 'Guaranteed labor availability even during unexpected weather anomalies and peak harvest weeks.' 
                  : 'Direct electronic bank settlement with transparent daily receipt breakdowns.'}
              </span>
            </div>
            <button
              onClick={() => setActiveTab(activeTab === 'farmers' ? 'workers' : 'farmers')}
              className="text-xs font-bold text-forest-700 hover:text-fresh-600 underline whitespace-nowrap"
            >
              View {activeTab === 'farmers' ? 'Worker' : 'Farmer'} Perspective →
            </button>
          </div>

        </div>

      </div>
    </section>
  );
};

export default BenefitsSection;
