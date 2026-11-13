'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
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
  Lock,
  PhoneCall,
  UserCheck,
  FileCheck,
  LayoutDashboard,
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
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState<string>('Delhi NCR');
  const [isBuddyOpen, setIsBuddyOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);

  const handleAuthSuccess = () => {
    // If registered or logged in, prompt onboarding questionnaire
    setIsOnboardingOpen(true);
  };

  const collegeBadges = [
    { name: 'Christ University', city: 'Bengaluru' },
    { name: 'IIT Delhi (Hauz Khas)', city: 'Delhi NCR' },
    { name: 'DU North Campus', city: 'Delhi NCR' },
    { name: 'COEP Tech', city: 'Pune' },
    { name: 'NMIMS / Mithibai', city: 'Mumbai' },
  ];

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
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
                  <a
                    href="#accommodations"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-98"
                  >
                    <span>Explore Verified PGs</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <Link
                    href="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E06D3B] hover:bg-[#c95d2f] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all active:scale-98"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Student Dashboard</span>
                  </Link>

                  <button
                    onClick={() => setIsBuddyOpen(true)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-[#E9E3D5] hover:border-[#0D4744] text-[#1A1A1A] font-bold text-sm shadow-sm hover:shadow transition-all"
                  >
                    <Bot className="w-4 h-4 text-[#E06D3B] animate-pulse" />
                    <span>Ask AI</span>
                  </button>
                </div>

                {/* Popular Campus Quick Pills */}
                <div className="mb-8">
                  <span className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-2">
                    Popular Campus Hubs:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {collegeBadges.map((badge) => (
                      <button
                        key={badge.name}
                        onClick={() => {
                          setSelectedCity(badge.city);
                          const el = document.getElementById('accommodations');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/90 border border-[#E9E3D5] hover:border-[#0D4744] text-xs font-medium text-stone-700 hover:text-[#0D4744] shadow-xs transition-colors"
                      >
                        <MapPin className="w-3 h-3 text-[#E06D3B]" />
                        <span>{badge.name}</span>
                      </button>
                    ))}
                  </div>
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
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0D4744] hover:text-[#E06D3B] transition-colors"
                    >
                      <span>Open Full Spatial Deck</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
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

        {/* STUDENT TRUST, SAFETY & VERIFICATION STANDARD */}
        <section className="py-20 bg-white border-t border-[#E9E3D5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D4744]/10 text-[#0D4744] text-xs font-bold mb-4">
                <ShieldCheck className="w-4 h-4 text-[#0D4744]" />
                <span>The UrbanMate Student Protection Guarantee</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1A] tracking-tight mb-4">
                Built to eliminate the stress of moving to a new city.
              </h2>
              <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
                Every PG, hostel, and service on UrbanMate is checked against a strict student welfare checklist before being listed.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E9E3D5] hover:border-[#0D4744] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#0D4744]/10 flex items-center justify-center text-[#0D4744] mb-5 group-hover:scale-105 transition-transform">
                  <UserCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A] mb-2">Physical In-Person Verification</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Our campus scouts physically visit each property to audit drinking water RO filters, fire exits, ventilation, and biometric warden protocols.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E9E3D5] hover:border-[#0D4744] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#E06D3B]/10 flex items-center justify-center text-[#E06D3B] mb-5 group-hover:scale-105 transition-transform">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A] mb-2">Zero-Deposit Scam Protection</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Transparent digital rent agreements, verified owner bank accounts, and fair 30-day notice deposit refund safeguards.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E9E3D5] hover:border-[#0D4744] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-[#0D4744]/10 flex items-center justify-center text-[#0D4744] mb-5 group-hover:scale-105 transition-transform">
                  <FileCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A] mb-2">Verified Senior Peer Network</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Real unvarnished reviews from seniors in your exact college and batch. No fabricated ratings or paid landlord promotions.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FBF9F5] border border-[#E9E3D5] hover:border-[#0D4744] transition-all group">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-600 mb-5 group-hover:scale-105 transition-transform">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A] mb-2">24/7 Rapid Student SOS</h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Instant one-tap access to local campus PCR vans, state women helpline 1090, National Emergency 112, and verified late-night transit tips.
                </p>
              </div>
            </div>
          </div>
        </section>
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
          setIsOnboardingOpen(false);
          router.push('/dashboard');
        }}
      />
    </div>
  );
}

