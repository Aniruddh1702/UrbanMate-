'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import AccommodationExplorer from '../components/accommodations/AccommodationExplorer';
import LocalServicesSection from '../components/services/LocalServicesSection';
import CampusTransitWidget from '../components/transport/CampusTransitWidget';
import { AIBuddyChat } from '../components/ai/AIBuddyChat';
import AuthModal from '../components/auth/AuthModal';
import StudentOnboardingModal from '../components/auth/StudentOnboardingModal';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Bot,
  Compass,
  CheckCircle2,
  Building,
  MapPin,
} from 'lucide-react';

// Dynamic import for Three.js Canvas to prevent SSR hydration issues
const MiniatureCityCanvas = dynamic(
  () => import('../components/3d/MiniatureCityCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] rounded-3xl bg-sand/40 animate-pulse flex items-center justify-center text-xs text-charcoal-200">
        Loading 3D Campus Environment...
      </div>
    ),
  }
);

export default function HomePage() {
  const [selectedCity, setSelectedCity] = useState<string>('Delhi NCR');
  const [isBuddyOpen, setIsBuddyOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const handleAuthSuccess = () => {
    // If registered or logged in, prompt onboarding questionnaire
    setIsOnboardingOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5]">
      {/* Navigation */}
      <Navbar
        selectedCity={selectedCity}
        onSelectCity={(city) => setSelectedCity(city)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenBuddy={() => setIsBuddyOpen(true)}
      />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-8 pb-16 md:py-20 overflow-hidden">
          {/* Subtle warm depth background accents */}
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#0D4744]/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 left-10 w-72 h-72 bg-[#E06D3B]/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: Hero Copy */}
              <div className="lg:col-span-6 z-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0D4744]/10 border border-[#0D4744]/20 text-[#0D4744] text-xs font-semibold mb-6 shadow-sm">
                  <ShieldCheck className="w-4 h-4 text-[#0D4744]" />
                  <span>Student Relocation Companion • 100% Zero Brokerage</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A1A1A] tracking-tight leading-[1.1] mb-6">
                  Moving to a new college city?{' '}
                  <span className="text-[#0D4744] underline decoration-[#E06D3B] decoration-wavy decoration-2">
                    Never walk alone.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-stone-600 leading-relaxed mb-8 max-w-xl">
                  Find verified student PGs and co-living within 15 minutes of your campus. Compare rent side-by-side, access fair-rate dabba & laundry services, and chat with your 24/7 AI relocation buddy.
                </p>

                {/* Call to Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-10">
                  <a
                    href="#accommodations"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-98"
                  >
                    <span>Explore Verified PGs</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <button
                    onClick={() => setIsBuddyOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-[#E9E3D5] hover:border-[#0D4744] text-[#1A1A1A] font-bold text-sm shadow-sm hover:shadow transition-all"
                  >
                    <Bot className="w-4 h-4 text-[#E06D3B] animate-pulse" />
                    <span>Ask AI Buddy</span>
                  </button>
                </div>

                {/* Trust Highlights */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E9E3D5]">
                  <div>
                    <span className="block text-xl font-extrabold text-[#1A1A1A]">₹0</span>
                    <span className="text-xs text-stone-500 font-medium">Brokerage Forever</span>
                  </div>
                  <div>
                    <span className="block text-xl font-extrabold text-[#0D4744]">100%</span>
                    <span className="text-xs text-stone-500 font-medium">Physically Verified</span>
                  </div>
                  <div>
                    <span className="block text-xl font-extrabold text-[#E06D3B]">24/7</span>
                    <span className="text-xs text-stone-500 font-medium">AI Campus Guide</span>
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Interactive Canvas */}
              <div className="lg:col-span-6">
                <div className="relative rounded-3xl p-3 bg-white/80 border border-[#E9E3D5] shadow-2xl backdrop-blur-sm">
                  {/* Floating campus badge */}
                  <div className="absolute top-6 left-6 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 border border-[#E9E3D5] shadow-md text-xs font-bold text-[#1A1A1A]">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                    <span>Interactive 3D Campus Grid • Click & Orbit</span>
                  </div>

                  <div className="w-full h-[460px] rounded-2xl overflow-hidden bg-gradient-to-b from-[#F3EFE6] to-[#E9E3D5]">
                    <MiniatureCityCanvas />
                  </div>

                  <div className="p-3 mt-1 flex items-center justify-between text-xs text-stone-500">
                    <span className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-[#0D4744]" />
                      Real-time spatial mapping of hostels & campus stops
                    </span>
                    <span className="text-[11px] font-semibold text-[#0D4744]">
                      Drag to rotate • Scroll to zoom
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ACCOMMODATIONS EXPLORER SECTION */}
        <AccommodationExplorer />

        {/* CAMPUS TRANSIT SECTION */}
        <CampusTransitWidget />

        {/* LOCAL STUDENT SERVICES SECTION */}
        <LocalServicesSection />
      </main>

      {/* Footer */}
      <Footer />

      {/* AI Buddy Floating Window */}
      <AIBuddyChat
        isOpen={isBuddyOpen}
        onClose={() => setIsBuddyOpen(false)}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Student Onboarding Questionnaire Modal */}
      <StudentOnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        onComplete={() => {
          alert('Profile preferences updated! AI Buddy is now customized for your college.');
        }}
      />
    </div>
  );
}

