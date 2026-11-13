'use client';

import React, { useState } from 'react';
import { api } from '../../lib/api';
import {
  DietaryPreference,
  SleepSchedule,
  CleanlinessStandard,
} from '@urbanmate/shared';
import { X, GraduationCap, Compass, Utensils, Moon, Sparkles, Check } from 'lucide-react';

interface StudentOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export default function StudentOnboardingModal({
  isOpen,
  onClose,
  onComplete,
}: StudentOnboardingModalProps) {
  const [collegeName, setCollegeName] = useState<string>('Christ University (Central Campus)');
  const [course, setCourse] = useState<string>('B.Tech Computer Science');
  const [minRent, setMinRent] = useState<number>(8000);
  const [maxRent, setMaxRent] = useState<number>(18000);
  const [diet, setDiet] = useState<DietaryPreference>(DietaryPreference.VEGETARIAN);
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule>(SleepSchedule.NIGHT_OWL);
  const [cleanliness, setCleanliness] = useState<CleanlinessStandard>(CleanlinessStandard.STRICT);
  const [smoking, setSmoking] = useState<boolean>(false);
  const [drinking, setDrinking] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.profile.update({
        collegeName,
        course,
        budget: {
          minRent,
          maxRent,
        },
        lifestyle: {
          diet,
          sleepSchedule,
          cleanliness,
          smoking,
          drinking,
        },
      });
      onComplete();
      onClose();
    } catch {
      // Complete anyway on mock or local network
      onComplete();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#FBF9F5] border border-[#E9E3D5] rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E9E3D5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#E06D3B] flex items-center justify-center text-white">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#1A1A1A]">
                Customize Your Student Experience
              </h3>
              <p className="text-[11px] text-stone-500">
                Help AI Buddy match compatible roommates and accurate PG listings
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* College Campus */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              College / University Campus
            </label>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. Christ University, PES University"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
              />
            </div>
          </div>

          {/* Course */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Degree & Major
            </label>
            <input
              type="text"
              required
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="e.g. B.Tech Computer Science, BBA Finance"
              className="w-full px-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
            />
          </div>

          {/* Budget Range */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Monthly Budget Range: <span className="text-[#0D4744]">₹{minRent.toLocaleString('en-IN')} - ₹{maxRent.toLocaleString('en-IN')}</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-stone-500 block mb-0.5">Min Rent</span>
                <input
                  type="number"
                  step={500}
                  value={minRent}
                  onChange={(e) => setMinRent(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 outline-none"
                />
              </div>
              <div>
                <span className="text-[10px] text-stone-500 block mb-0.5">Max Rent</span>
                <input
                  type="number"
                  step={500}
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-stone-300 outline-none"
                />
              </div>
            </div>
          </div>

          {/* Lifestyle: Diet */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Dietary Preference
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: DietaryPreference.VEGETARIAN, label: 'Vegetarian' },
                { id: DietaryPreference.NON_VEGETARIAN, label: 'Non-Veg' },
                { id: DietaryPreference.JAIN, label: 'Jain' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDiet(opt.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                    diet === opt.id
                      ? 'bg-[#0D4744] text-white border-[#0D4744]'
                      : 'bg-white text-stone-700 border-[#E9E3D5] hover:border-stone-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lifestyle: Sleep Schedule */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Study & Sleep Schedule
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: SleepSchedule.EARLY_BIRD, label: 'Early Bird (10 PM)' },
                { id: SleepSchedule.NIGHT_OWL, label: 'Night Owl (2 AM)' },
                { id: SleepSchedule.FLEXIBLE, label: 'Flexible' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSleepSchedule(opt.id)}
                  className={`py-2 px-2 text-xs font-semibold rounded-xl border text-center transition-all ${
                    sleepSchedule === opt.id
                      ? 'bg-[#0D4744] text-white border-[#0D4744]'
                      : 'bg-white text-stone-700 border-[#E9E3D5] hover:border-stone-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? 'Saving Preferences...' : 'Save & Tailor AI Buddy'}
          </button>
        </form>
      </div>
    </div>
  );
}

