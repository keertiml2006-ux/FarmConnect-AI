import React, { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import AuthModal from '../components/auth/AuthModal';
import Hero from '../components/landing/Hero';
import StatsSection from '../components/landing/StatsSection';
import HowItWorks from '../components/landing/HowItWorks';
import FeaturesSection from '../components/landing/FeaturesSection';
import BenefitsSection from '../components/landing/BenefitsSection';
import AboutSection from '../components/landing/AboutSection';
import TestimonialsSection from '../components/landing/TestimonialsSection';
import ContactSection from '../components/landing/ContactSection';
import CTASection from '../components/landing/CTASection';

export const LandingPage = () => {
  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    mode: 'login', // 'login' or 'register'
    role: 'farmer' // 'farmer', 'worker', 'equipment'
  });

  const handleOpenAuth = (mode = 'login', role = 'farmer') => {
    setAuthModalState({
      isOpen: true,
      mode,
      role
    });
  };

  const handleCloseAuth = () => {
    setAuthModalState(prev => ({
      ...prev,
      isOpen: false
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream-100 selection:bg-fresh-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar onOpenAuth={handleOpenAuth} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero onOpenAuth={handleOpenAuth} />

        {/* 2. Statistics Section (clearly labelled demo figures) */}
        <StatsSection />

        {/* 3. How It Works Section (4 core steps) */}
        <HowItWorks onOpenAuth={handleOpenAuth} />

        {/* 4. Main Features Section (6 core features) */}
        <FeaturesSection onOpenAuth={handleOpenAuth} />

        {/* 5. Benefits Section (Separate benefits for farmers and workers) */}
        <BenefitsSection onOpenAuth={handleOpenAuth} />

        {/* 6. About Section */}
        <AboutSection onOpenAuth={handleOpenAuth} />

        {/* 7. Testimonials Section (Demo content) */}
        <TestimonialsSection />

        {/* 8. Contact Section */}
        <ContactSection />

        {/* 9. Final Call to Action Section */}
        <CTASection onOpenAuth={handleOpenAuth} />
      </main>

      {/* Footer */}
      <Footer onOpenAuth={handleOpenAuth} />

      {/* Interactive Auth Modal (Login / Register) */}
      <AuthModal
        isOpen={authModalState.isOpen}
        onClose={handleCloseAuth}
        initialMode={authModalState.mode}
        initialRole={authModalState.role}
      />
    </div>
  );
};

export default LandingPage;
