import React from 'react';
import { Compass, ShieldCheck, PhoneCall, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-sand bg-ivory-200 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand & Purpose */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-teal-deep flex items-center justify-center text-ivory-100">
                <Compass className="w-4 h-4 text-accent-orange" />
              </div>
              <span className="font-extrabold text-lg text-charcoal-500">
                Urban<span className="text-teal-deep">Mate</span>
              </span>
            </div>
            <p className="text-xs text-charcoal-200 leading-relaxed max-w-md mb-6">
              UrbanMate is a dedicated student relocation companion. We verify PGs,
              hostels, tiffin providers, and campus commute routes to make your transition
              into higher education safe, transparent, and seamless.
            </p>
            <div className="flex items-center gap-2 text-xs font-medium text-teal-deep">
              <ShieldCheck className="w-4 h-4 text-accent-orange" />
              <span>100% Verified Accommodation Guarantee • Zero Fake Listings</span>
            </div>
          </div>

          {/* Emergency Safety Resources */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-400 mb-4 flex items-center gap-2">
              <PhoneCall className="w-3.5 h-3.5 text-accent-orange" />
              Student Helpline
            </h4>
            <ul className="space-y-2.5 text-xs text-charcoal-300">
              <li>
                <span className="text-charcoal-100 block text-[10px]">National Women Helpline</span>
                <span className="font-semibold text-charcoal-500">1091 / 112</span>
              </li>
              <li>
                <span className="text-charcoal-100 block text-[10px]">Student Distress Support</span>
                <span className="font-semibold text-charcoal-500">1800-233-3330</span>
              </li>
              <li>
                <span className="text-charcoal-100 block text-[10px]">UrbanMate Safety Hotline</span>
                <span className="font-semibold text-teal-deep">support@urbanmate.internal</span>
              </li>
            </ul>
          </div>

          {/* Student Hubs */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-400 mb-4">
              Active Student Hubs
            </h4>
            <ul className="space-y-2 text-xs text-charcoal-200">
              <li>Delhi University (North & South Campus)</li>
              <li>Bengaluru (Koramangala & HSR)</li>
              <li>Pune (FC Road & Kothrud)</li>
              <li>Greater Noida Knowledge Park</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-sand/60 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-charcoal-100">
          <p>© {new Date().getFullYear()} UrbanMate Technologies. Built for college students.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted with <Heart className="w-3.5 h-3.5 text-accent-orange fill-accent-orange" /> for university freshmen
          </p>
        </div>
      </div>
    </footer>
  );
};

