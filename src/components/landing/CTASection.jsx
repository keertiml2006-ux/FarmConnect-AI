import React from 'react';
import { Sprout, Users, ArrowRight, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import Button from '../common/Button';

export const CTASection = ({ onOpenAuth }) => {
  return (
    <section className="py-16 md:py-24 bg-forest-900 text-white relative overflow-hidden">
      
      {/* Background Graphic elements */}
      <div className="absolute inset-0 opacity-15 bg-dot-pattern pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-fresh-500/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-forest-800 border border-fresh-500/40 px-4 py-1.5 rounded-full">
          <Sparkles className="w-4 h-4 text-fresh-400" />
          <span className="text-xs md:text-sm font-bold text-fresh-200">
            Start Your First AI Agricultural Match Today
          </span>
        </div>

        {/* Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight max-w-3xl mx-auto">
          Ready to Modernize Your Farm Workforce Management?
        </h2>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-stone-300 max-w-2xl mx-auto leading-relaxed">
          Join thousands of modern farmers and agricultural workers who have eliminated labor shortages, secured timely harvests, and instituted transparent digital escrow payments.
        </p>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            variant="accent"
            size="lg"
            icon={Sprout}
            onClick={() => onOpenAuth('register', 'farmer')}
            className="w-full sm:w-auto shadow-xl shadow-fresh-600/30 text-white font-bold px-8"
          >
            I Need Farm Workers
          </Button>

          <Button
            variant="white"
            size="lg"
            icon={Users}
            onClick={() => onOpenAuth('register', 'worker')}
            className="w-full sm:w-auto shadow-xl text-forest-900 font-bold px-8 hover:bg-cream-100"
          >
            I am Looking for Farm Work
          </Button>
        </div>

        {/* Guarantees checklist */}
        <div className="pt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-fresh-200 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-fresh-400" />
            No Upfront Membership Fees
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-fresh-400" />
            100% Escrow Wage Security
          </span>
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-fresh-400" />
            Vetted Machine & Drone Operators
          </span>
        </div>

      </div>
    </section>
  );
};

export default CTASection;
