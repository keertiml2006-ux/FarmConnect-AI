import React from 'react';
import { Clock, CheckCircle2, Users, DollarSign, TrendingUp, Sparkles, ShieldCheck } from 'lucide-react';
import { statisticsData } from '../../data/landingData';

export const StatsSection = () => {
  const iconMap = {
    1: Clock,
    2: CheckCircle2,
    3: Users,
    4: DollarSign
  };

  return (
    <section className="relative -mt-8 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-3xl p-6 md:p-8 lg:p-10 shadow-card border border-forest-100">
        
        {/* Top Disclaimer Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 mb-8 border-b border-stone-100 gap-3">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-md bg-forest-100 text-forest-700">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs sm:text-sm font-bold text-forest-900">
              Platform Growth & Impact Metrics
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream-200 border border-cream-300 text-xs font-semibold text-stone-600">
            <span className="w-2 h-2 rounded-full bg-fresh-500 animate-pulse" />
            <span>Interactive Demo Dataset (Simulated Figures)</span>
          </div>
        </div>

        {/* 4 Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {statisticsData.map((stat) => {
            const Icon = iconMap[stat.id] || Sparkles;
            return (
              <div
                key={stat.id}
                className="group relative p-5 rounded-2xl bg-cream-100/70 hover:bg-forest-50/60 border border-forest-100/80 transition-all duration-300 hover:shadow-sm hover:-translate-y-1"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-forest-700 text-white flex items-center justify-center shadow-xs group-hover:bg-fresh-600 transition-colors">
                    <Icon className="w-5 h-5 text-fresh-300 group-hover:text-white" />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-forest-100 text-forest-800 border border-forest-200">
                    {stat.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-3xl md:text-4xl font-black text-forest-900 tracking-tight">
                    {stat.value}
                  </div>
                  <h4 className="text-sm font-bold text-stone-800">
                    {stat.label}
                  </h4>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    {stat.subtext}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-forest-100/60 flex items-center gap-1.5 text-xs font-semibold text-fresh-700">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>{stat.growth}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default StatsSection;
