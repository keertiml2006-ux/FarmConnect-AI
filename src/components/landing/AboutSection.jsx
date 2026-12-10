import React from 'react';
import { Sprout, Sparkles, ShieldCheck, HeartHandshake, Eye, Award, CheckCircle2 } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';

export const AboutSection = ({ onOpenAuth }) => {
  const pillars = [
    {
      icon: Sparkles,
      title: 'Precision Task Matching',
      description: 'Moving beyond crude day labor. Our AI evaluates specific crop varieties, ripeness windows, terrain slope, and equipment specifications to match the right hands for each distinct task.'
    },
    {
      icon: ShieldCheck,
      title: 'Worker Dignity & Escrow Security',
      description: 'Agricultural laborers represent the backbone of global food production. We ensure wage transparency, timely digital deposits, and dignity with verified job histories.'
    },
    {
      icon: HeartHandshake,
      title: 'Protecting Food Security',
      description: 'Millions of dollars in agricultural yield are lost each year simply because harvesters arrive 48 hours too late. We eliminate bottleneck delays with real-time routing.'
    }
  ];

  return (
    <section id="about" className="py-20 md:py-28 bg-cream-100 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          badge="About FarmConnect AI"
          badgeIcon={Sprout}
          title="Bridging Ancient Farmland with Cutting-Edge Artificial Intelligence"
          subtitle="We are transforming agricultural labor from an unpredictable seasonal scramble into an organized, reliable, and fair ecosystem for farmers and laborers alike."
          className="mb-14"
        />

        {/* Narrative & Visual Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Image & Interactive Badge Collage */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-card border-4 border-white">
              <img
                src="https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1200&q=80"
                alt="Agricultural specialists collaborating in high-yield farm field"
                className="w-full h-[420px] object-cover object-center hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="text-[11px] uppercase tracking-wider font-bold bg-fresh-600 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  Our Field Philosophy
                </span>
                <p className="text-sm font-semibold text-stone-100">
                  "Every acre of ripe crop deserves skilled hands at the exact moment of harvest."
                </p>
              </div>
            </div>

            {/* Floating Experience Badge */}
            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-4 shadow-xl border border-forest-100 hidden sm:flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-forest-700 text-white flex items-center justify-center font-bold">
                <Award className="w-6 h-6 text-fresh-400" />
              </div>
              <div>
                <span className="text-xl font-black text-forest-900 block leading-tight">100%</span>
                <span className="text-xs text-stone-500 font-medium">Equitable Labor Standards</span>
              </div>
            </div>
          </div>

          {/* Right Narrative */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="text-2xl md:text-3xl font-extrabold text-forest-900 leading-snug">
              Eliminating the Agricultural Labor Paradox
            </h3>

            <p className="text-stone-700 text-sm md:text-base leading-relaxed">
              Every year across agricultural belts, a tragic contradiction occurs: farmers watch crops spoil in the field due to labor shortages, while skilled rural laborers sit idle only three villages away without knowledge of the available work.
            </p>

            <p className="text-stone-700 text-sm md:text-base leading-relaxed">
              <strong>FarmConnect AI</strong> solves this fundamental mismatch. Using intelligent task decomposition, localized dialect voice interfaces, and geospatial proximity algorithms, we connect farmers needing specific tasks done with verified workers and machinery operators in record time.
            </p>

            {/* 3 Pillars List */}
            <div className="space-y-4 pt-4">
              {pillars.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-forest-100/70 shadow-xs">
                    <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-fresh-600" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest-900 mb-1">
                        {pillar.title}
                      </h4>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default AboutSection;
