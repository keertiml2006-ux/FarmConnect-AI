import React, { useState } from 'react';
import { Star, Quote, CheckCircle2, MapPin, Sparkles, Sprout, Users } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import { testimonialsData } from '../../data/landingData';

export const TestimonialsSection = () => {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' 
    ? testimonialsData 
    : testimonialsData.filter(t => filter === 'farmers' ? t.verifiedType.includes('Owner') || t.verifiedType.includes('Orchardist') : t.verifiedType.includes('Leader'));

  return (
    <section className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          badge="Verified Field Feedback"
          badgeIcon={Star}
          title="Proven on Actual Farmland"
          subtitle="Real-world results from farm owners, specialized crew leaders, and agricultural equipment operators using FarmConnect AI."
          className="mb-8"
        />

        {/* Demo Content Disclaimer Banner */}
        <div className="flex justify-center mb-12">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cream-200 border border-cream-300 text-xs font-semibold text-stone-600">
            <span className="w-2 h-2 rounded-full bg-fresh-500" />
            <span>Simulated Representative User Testimonials (Demo Dataset)</span>
          </span>
        </div>

        {/* Testimonials Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-cream-50 rounded-3xl p-8 border border-forest-100 hover:border-fresh-300 shadow-soft hover:shadow-card transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Top Rating & Quote Icon */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-1">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <div className="w-9 h-9 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center">
                    <Quote className="w-4 h-4" />
                  </div>
                </div>

                {/* Quote Text */}
                <p className="text-stone-700 text-sm md:text-base leading-relaxed italic mb-6">
                  "{item.quote}"
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-6 border-t border-forest-100/80 flex items-center gap-3.5">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-fresh-400/80 shadow-xs"
                />
                <div>
                  <h4 className="text-sm font-bold text-forest-900 flex items-center gap-1.5">
                    {item.name}
                    <CheckCircle2 className="w-3.5 h-3.5 text-fresh-600" />
                  </h4>
                  <p className="text-xs text-stone-600 font-medium">
                    {item.role}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-stone-400 mt-0.5">
                    <MapPin className="w-3 h-3 text-fresh-600" />
                    <span>{item.location} • {item.farmSize}</span>
                  </div>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Trust Metric Row */}
        <div className="mt-14 py-6 px-8 rounded-2xl bg-forest-50 border border-forest-100 flex flex-wrap items-center justify-around gap-6 text-center">
          <div>
            <span className="text-2xl font-black text-forest-900">4.92 / 5.0</span>
            <span className="block text-xs text-stone-600 font-medium mt-0.5">Overall Satisfaction Score</span>
          </div>
          <div className="hidden sm:block w-px h-8 bg-forest-200" />
          <div>
            <span className="text-2xl font-black text-forest-900">100%</span>
            <span className="block text-xs text-stone-600 font-medium mt-0.5">Direct Escrow Wage Settlement</span>
          </div>
          <div className="hidden sm:block w-px h-8 bg-forest-200" />
          <div>
            <span className="text-2xl font-black text-forest-900">&lt; 3.2 Hours</span>
            <span className="block text-xs text-stone-600 font-medium mt-0.5">Average Worker Match Time</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default TestimonialsSection;
