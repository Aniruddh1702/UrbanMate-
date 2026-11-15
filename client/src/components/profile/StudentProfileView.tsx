'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  GraduationCap, 
  MapPin, 
  ShieldCheck, 
  Save, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { 
  UserDTO, 
  StudentProfileDTO, 
  DietaryPreference, 
  SleepSchedule, 
  CleanlinessStandard 
} from '@urbanmate/shared';
import { api } from '@/lib/api';

interface StudentProfileViewProps {
  user: UserDTO | null;
  profile: StudentProfileDTO | null;
  onProfileUpdated: (updated: StudentProfileDTO) => void;
  onNavigateToSaved: () => void;
}

export default function StudentProfileView({
  user,
  profile,
  onProfileUpdated,
  onNavigateToSaved,
}: StudentProfileViewProps) {
  const [collegeName, setCollegeName] = useState(profile?.collegeName || 'Christ University, SG Palya');
  const [course, setCourse] = useState(profile?.course || 'Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState<number>(profile?.graduationYear || 2026);
  const [minRent, setMinRent] = useState<number>(profile?.budget?.minRent || 8000);
  const [maxRent, setMaxRent] = useState<number>(profile?.budget?.maxRent || 18000);
  const [diet, setDiet] = useState<DietaryPreference>(profile?.lifestyle?.diet || DietaryPreference.VEGETARIAN);
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule>(profile?.lifestyle?.sleepSchedule || SleepSchedule.FLEXIBLE);
  const [cleanliness, setCleanliness] = useState<CleanlinessStandard>(profile?.lifestyle?.cleanliness || CleanlinessStandard.STRICT);
  const [smoking, setSmoking] = useState<boolean>(profile?.lifestyle?.smoking || false);
  const [drinking, setDrinking] = useState<boolean>(profile?.lifestyle?.drinking || false);

  const [hometown, setHometown] = useState('New Delhi, NCR');
  const [currentLocality, setCurrentLocality] = useState('Koramangala 5th Block');

  const [isSaving, setIsSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (profile) {
      if (profile.collegeName) setCollegeName(profile.collegeName);
      if (profile.course) setCourse(profile.course);
      if (profile.graduationYear) setGraduationYear(profile.graduationYear);
      if (profile.budget) {
        setMinRent(profile.budget.minRent);
        setMaxRent(profile.budget.maxRent);
      }
      if (profile.lifestyle) {
        setDiet(profile.lifestyle.diet);
        setSleepSchedule(profile.lifestyle.sleepSchedule);
        setCleanliness(profile.lifestyle.cleanliness);
        setSmoking(profile.lifestyle.smoking);
        setDrinking(profile.lifestyle.drinking);
      }
    }
  }, [profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedbackMsg(null);

    try {
      const payload: Partial<StudentProfileDTO> = {
        collegeName,
        course,
        graduationYear,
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
      };

      const updated = await api.profile.update(payload);
      onProfileUpdated(updated);
      setFeedbackMsg({
        type: 'success',
        text: 'Your profile has been saved successfully.',
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err?.message || 'Failed to update profile. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm overflow-hidden">
        {/* Sky-Blue Gradient Banner */}
        <div className="h-28 sm:h-32 bg-gradient-to-r from-skyBrand-500 via-skyBrand-600 to-lavenderBrand-500 relative px-6 py-4 flex items-start justify-end">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-navyText text-[10px] font-bold shadow-xs">
            <ShieldCheck className="w-3 h-3 text-skyBrand-500" /> ID: #{user?.id?.slice(0, 8) || 'UM-8821'}
          </span>
        </div>

        {/* Identity & Actions Bar */}
        <div className="px-5 pb-5 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 mb-4">
            {/* Avatar & Name */}
            <div className="flex items-end gap-3.5">
              <div className="w-20 h-20 rounded-2xl bg-white p-1 shadow-md border border-skyBrand-100 flex-shrink-0 relative">
                <div className="w-full h-full rounded-xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-heading text-2xl font-extrabold">
                  {user?.fullName?.charAt(0) || 'S'}
                </div>
                <div className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-500 text-white rounded-full border-2 border-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-xl sm:text-2xl font-extrabold text-navyText">
                    {user?.fullName || 'Scholar'}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-skyBrand-100 text-skyBrand-700">
                    Verified
                  </span>
                </div>
                <p className="text-xs text-navyText-400 font-medium truncate">
                  {user?.email}
                </p>
              </div>
            </div>

            {/* Top Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNavigateToSaved}
                className="px-3.5 py-2 bg-skyBrand-50 border border-skyBrand-100 text-navyText-700 rounded-xl text-xs font-bold hover:bg-skyBrand-100 transition-colors"
              >
                Saved Places
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2 bg-skyBrand-500 text-white rounded-xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-xs disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </div>

          {/* Feedback message toast */}
          {feedbackMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 mb-3 ${
                feedbackMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-roseBrand-50 text-roseBrand-500 border border-roseBrand-200'
              }`}
            >
              {feedbackMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-roseBrand-500 flex-shrink-0" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-skyBrand-50 text-xs">
            <div className="p-2.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70">
              <span className="text-[9px] uppercase font-bold text-navyText-400 block">Institution</span>
              <span className="font-bold text-navyText truncate block">{collegeName}</span>
            </div>
            <div className="p-2.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70">
              <span className="text-[9px] uppercase font-bold text-navyText-400 block">Course</span>
              <span className="font-bold text-navyText truncate block">{course}</span>
            </div>
            <div className="p-2.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70">
              <span className="text-[9px] uppercase font-bold text-navyText-400 block">Target Budget</span>
              <span className="font-bold text-navyText block font-mono">₹{minRent.toLocaleString('en-IN')} - ₹{maxRent.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2.5 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70">
              <span className="text-[9px] uppercase font-bold text-navyText-400 block">Locality</span>
              <span className="font-bold text-navyText truncate block">{currentLocality}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-4">
        {/* Academic Details */}
        <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 space-y-3.5">
          <div className="flex items-center gap-2.5 border-b border-skyBrand-50 pb-2.5">
            <div className="w-7 h-7 rounded-lg bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-navyText">Academic Credentials</h2>
              <p className="text-[11px] text-navyText-400 font-medium">Your educational institution and degree details.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-navyText block">College / University</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-skyBrand-50/50 border border-skyBrand-100 rounded-xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-navyText block">Graduation Year</label>
              <input
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                min="2024"
                max="2032"
                className="w-full px-3.5 py-2 text-xs bg-skyBrand-50/50 border border-skyBrand-100 rounded-xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="md:col-span-3 space-y-1">
              <label className="text-xs font-bold text-navyText block">Degree / Major</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-skyBrand-50/50 border border-skyBrand-100 rounded-xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* Relocation & City Hubs */}
        <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 space-y-3.5">
          <div className="flex items-center gap-2.5 border-b border-skyBrand-50 pb-2.5">
            <div className="w-7 h-7 rounded-lg bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-navyText">Relocation & City Hubs</h2>
              <p className="text-[11px] text-navyText-400 font-medium">Connect with scholars migrating from similar regions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-bold text-navyText block">Hometown / State</label>
              <input
                type="text"
                value={hometown}
                onChange={(e) => setHometown(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-skyBrand-50/50 border border-skyBrand-100 rounded-xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-navyText block">Current Living Locality</label>
              <input
                type="text"
                value={currentLocality}
                onChange={(e) => setCurrentLocality(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-skyBrand-50/50 border border-skyBrand-100 rounded-xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* Accommodation Preferences */}
        <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-skyBrand-50 pb-2.5">
            <div className="w-7 h-7 rounded-lg bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-base font-bold text-navyText">Living Preferences</h2>
              <p className="text-[11px] text-navyText-400 font-medium">Flatmate compatibility and dietary preferences.</p>
            </div>
          </div>

          {/* Budget Range Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-navyText">
              <span>Monthly Budget Allocation</span>
              <span className="font-heading text-skyBrand-600 font-extrabold font-mono">
                ₹{minRent.toLocaleString('en-IN')} — ₹{maxRent.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] text-navyText-400 font-semibold block mb-0.5">Min Rent</span>
                <input
                  type="range"
                  min="5000"
                  max="20000"
                  step="500"
                  value={minRent}
                  onChange={(e) => setMinRent(Number(e.target.value))}
                  className="w-full cursor-pointer h-1.5 bg-skyBrand-100 rounded-lg"
                />
              </div>
              <div>
                <span className="text-[10px] text-navyText-400 font-semibold block mb-0.5">Max Rent</span>
                <input
                  type="range"
                  min="10000"
                  max="40000"
                  step="1000"
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full cursor-pointer h-1.5 bg-skyBrand-100 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Diet Preferences */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-navyText block">Dietary Inclusions</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: DietaryPreference.VEGETARIAN, label: 'Vegetarian' },
                { id: DietaryPreference.NON_VEGETARIAN, label: 'Non-Veg' },
                { id: DietaryPreference.JAIN, label: 'Jain' },
                { id: DietaryPreference.VEGAN, label: 'Vegan' },
                { id: DietaryPreference.ANY, label: 'Any Diet' },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setDiet(opt.id)}
                  className={`py-2 px-2 text-xs rounded-xl border text-center font-bold transition-all ${
                    diet === opt.id
                      ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-xs'
                      : 'bg-skyBrand-50/50 border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-skyBrand-500 text-white rounded-xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-xs disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
