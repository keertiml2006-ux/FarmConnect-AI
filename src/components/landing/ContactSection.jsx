import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  Headphones, 
  MessageSquare,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import Button from '../common/Button';
import { contactDetails } from '../../data/landingData';

export const ContactSection = () => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    role: 'Farmer',
    cropAcreage: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({
        name: '',
        contact: '',
        role: 'Farmer',
        cropAcreage: '',
        message: ''
      });
    }, 5000);
  };

  return (
    <section id="contact" className="py-20 md:py-28 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <SectionHeader
          badge="Contact & Extension Network"
          badgeIcon={Phone}
          title="We Are Rooted in Your Agricultural Community"
          subtitle="Have questions about AI crew matching, fleet equipment listing, or village cluster partnerships? Our field team is here to assist."
          className="mb-14"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Column: Direct Contact Information Cards */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-forest-900 text-white rounded-3xl p-8 shadow-card border border-forest-800 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-fresh-400 block mb-1">
                  Immediate Farm Assistance
                </span>
                <h3 className="text-2xl font-black">
                  Agricultural Operations Hub
                </h3>
                <p className="text-xs text-stone-300 mt-2 leading-relaxed">
                  Direct lines for emergency harvesting workforce deployment, equipment breakdown swaps, and farmer onboardings.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-800 border border-forest-700 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-fresh-400" />
                  </div>
                  <div>
                    <span className="text-xs text-stone-400 block">Toll-Free Farmer Hotline</span>
                    <strong className="text-sm text-white font-bold">{contactDetails.phone}</strong>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-800 border border-forest-700 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-fresh-400" />
                  </div>
                  <div>
                    <span className="text-xs text-stone-400 block">Official Inquiries & Support</span>
                    <strong className="text-sm text-white font-bold">{contactDetails.email}</strong>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-800 border border-forest-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-fresh-400" />
                  </div>
                  <div>
                    <span className="text-xs text-stone-400 block">Regional Headquarters</span>
                    <strong className="text-xs text-stone-200 block mt-0.5">{contactDetails.address}</strong>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-forest-800 border border-forest-700 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-fresh-400" />
                  </div>
                  <div>
                    <span className="text-xs text-stone-400 block">Operational Support Hours</span>
                    <strong className="text-xs text-stone-200 block mt-0.5">{contactDetails.hours}</strong>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-forest-800 flex items-center gap-2 text-xs text-fresh-300 font-semibold">
                <ShieldCheck className="w-4 h-4 text-fresh-400" />
                <span>{contactDetails.emergency}</span>
              </div>
            </div>

            {/* Micro FAQ Card */}
            <div className="p-6 rounded-2xl bg-cream-50 border border-forest-100/80">
              <h4 className="text-sm font-bold text-forest-900 mb-2">
                Need Fast Farm Onboarding?
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                Village cooperatives, agricultural farmer-producer organizations (FPOs), and equipment fleets can schedule a regional representative visit.
              </p>
            </div>

          </div>

          {/* Right Column: Interactive Contact / Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-cream-50 rounded-3xl p-8 md:p-10 border border-forest-100 shadow-soft">
              
              <div className="mb-6">
                <h3 className="text-xl md:text-2xl font-bold text-forest-900">
                  Send a Direct Inquiry
                </h3>
                <p className="text-xs md:text-sm text-stone-600 mt-1">
                  Fill out the form below and an agricultural field coordinator will respond within 2 hours.
                </p>
              </div>

              {submitted ? (
                <div className="p-8 rounded-2xl bg-white border border-fresh-300 text-center space-y-3 animate-in fade-in duration-300">
                  <div className="w-14 h-14 mx-auto rounded-full bg-fresh-100 text-fresh-600 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="text-xl font-bold text-forest-900">Inquiry Received!</h4>
                  <p className="text-sm text-stone-700 max-w-md mx-auto">
                    Thank you, <strong>{formData.name || 'Partner'}</strong>. Your request has been queued. Our local coordinator will connect with you via mobile shortly.
                  </p>
                  <span className="inline-block text-xs text-stone-400">
                    Reference ID: #AGRI-REQ-{Math.floor(100000 + Math.random() * 900000)}
                  </span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Gurminder Cheema"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                        Mobile Number or Email *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        placeholder="e.g. +91 98140 XXXXX"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                        I am a:
                      </label>
                      <select
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                      >
                        <option>Farmer / Farm Owner</option>
                        <option>Labour Contractor / Crew Leader</option>
                        <option>Machinery & Harvester Owner</option>
                        <option>FPO / Agricultural Cooperative</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                        Crop & Approximate Acreage
                      </label>
                      <input
                        type="text"
                        value={formData.cropAcreage}
                        onChange={(e) => setFormData({ ...formData, cropAcreage: e.target.value })}
                        placeholder="e.g. Cotton • 40 Acres"
                        className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                      Your Message or Workforce Need *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe your upcoming task, expected dates, number of workers or type of machinery required..."
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-forest-600 resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    icon={Send}
                    className="w-full sm:w-auto font-bold shadow-md"
                  >
                    Submit Field Inquiry
                  </Button>
                </form>
              )}

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default ContactSection;
