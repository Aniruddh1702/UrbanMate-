'use client';

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  GraduationCap, 
  MapPin, 
  ShieldCheck, 
  Save, 
  Sparkles, 
  Bell, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  Camera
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

  const [notifyWhatsApp, setNotifyWhatsApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [profileVisibleToClassmates, setProfileVisibleToClassmates] = useState(true);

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
        text: 'Your student profile has been updated and saved to the campus registry.',
      });
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err?.message || 'Failed to update profile. Please verify your connection.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Profile Identity Card */}
      <div className="serko-surface overflow-hidden bg-white">
        {/* Sky-Blue Lavender Cover Gradient */}
        <div className="h-44 sm:h-52 bg-gradient-to-r from-skyBrand-500 via-lavenderBrand-500 to-roseBrand-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="serko-pill bg-white/95 text-navyText text-[10px] font-bold shadow-sm backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-skyBrand-500" /> Scholar ID: #{user?.id?.slice(0, 8) || 'UM-8821'}
            </span>
          </div>
        </div>

        {/* Profile Avatar & Identity Row */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-14 mb-4">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-3xl bg-white p-1.5 shadow-sky-soft border border-skyBrand-100 relative group">
                <div className="w-full h-full rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-heading text-3xl font-extrabold shadow-sm">
                  {user?.fullName?.charAt(0) || 'S'}
                </div>
                <div className="absolute bottom-0 right-0 p-1 bg-emerald-500 text-white rounded-full border-2 border-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-2xl font-extrabold text-navyText">
                    {user?.fullName || 'Scholar'}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-skyBrand-100 text-skyBrand-700 border border-skyBrand-200">
                    Verified Student
                  </span>
                </div>
                <p className="text-xs text-navyText-500 font-semibold">
                  {user?.email} • Enrolled Scholar
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNavigateToSaved}
                className="px-4 py-2.5 bg-skyBrand-50 border border-skyBrand-100 text-navyText-700 rounded-2xl text-xs font-bold hover:bg-skyBrand-100 transition-colors"
              >
                Saved Places
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-sky-soft disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </div>

          {/* Toast feedback */}
          {feedbackMsg && (
            <div
              className={`p-3.5 rounded-2xl text-xs font-semibold flex items-center gap-2 mb-4 ${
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

          {/* Quick Info Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-skyBrand-100 text-xs">
            <div className="p-3 bg-skyBrand-50/60 rounded-2xl border border-skyBrand-100">
              <span className="text-[10px] uppercase font-bold text-navyText-400 block">Institution</span>
              <span className="font-bold text-navyText truncate block">{collegeName}</span>
            </div>
            <div className="p-3 bg-skyBrand-50/60 rounded-2xl border border-skyBrand-100">
              <span className="text-[10px] uppercase font-bold text-navyText-400 block">Course</span>
              <span className="font-bold text-navyText truncate block">{course}</span>
            </div>
            <div className="p-3 bg-skyBrand-50/60 rounded-2xl border border-skyBrand-100">
              <span className="text-[10px] uppercase font-bold text-navyText-400 block">Target Budget</span>
              <span className="font-bold text-navyText block font-heading">₹{minRent.toLocaleString('en-IN')} - ₹{maxRent.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 bg-skyBrand-50/60 rounded-2xl border border-skyBrand-100">
              <span className="text-[10px] uppercase font-bold text-navyText-400 block">Current Locality</span>
              <span className="font-bold text-navyText truncate block">{currentLocality}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Academic Details */}
        <div className="serko-surface p-6 sm:p-8 bg-white space-y-4">
          <div className="flex items-center gap-3 border-b border-skyBrand-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-navyText">Academic Details</h2>
              <p className="text-xs text-navyText-500 font-medium">Your educational institution and degree credentials.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-bold text-navyText block">College / University</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navyText block">Graduation Year</label>
              <input
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                min="2024"
                max="2032"
                className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-bold text-navyText block">Degree Program</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* Relocation & Locality */}
        <div className="serko-surface p-6 sm:p-8 bg-white space-y-4">
          <div className="flex items-center gap-3 border-b border-skyBrand-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-navyText">Relocation & City Hubs</h2>
              <p className="text-xs text-navyText-500 font-medium">Connect with scholars moving from similar home regions.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navyText block">Hometown / State</label>
              <input
                type="text"
                value={hometown}
                onChange={(e) => setHometown(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navyText block">Current Living Locality</label>
              <input
                type="text"
                value={currentLocality}
                onChange={(e) => setCurrentLocality(e.target.value)}
                className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:border-skyBrand-400 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* Accommodation Preferences */}
        <div className="serko-surface p-6 sm:p-8 bg-white space-y-6">
          <div className="flex items-center gap-3 border-b border-skyBrand-100 pb-3">
            <div className="w-8 h-8 rounded-xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-navyText">Living & Flatmate Preferences</h2>
              <p className="text-xs text-navyText-500 font-medium">Used for flatmate compatibility matching.</p>
            </div>
          </div>

          {/* Budget Range Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-navyText">Monthly Rent Range</span>
              <span className="font-heading text-xs font-extrabold text-skyBrand-600">
                ₹{minRent.toLocaleString('en-IN')} — ₹{maxRent.toLocaleString('en-IN')} / mo
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-navyText-400 font-semibold block mb-1">Min Budget</span>
                <input
                  type="range"
                  min="5000"
                  max="20000"
                  step="500"
                  value={minRent}
                  onChange={(e) => setMinRent(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>
              <div>
                <span className="text-[10px] text-navyText-400 font-semibold block mb-1">Max Budget</span>
                <input
                  type="range"
                  min="10000"
                  max="40000"
                  step="1000"
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Diet Preferences */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-navyText block">Dietary Inclusions</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: DietaryPreference.VEGETARIAN, label: 'Vegetarian' },
                { id: DietaryPreference.NON_VEGETARIAN, label: 'Non-Veg' },
                { id: DietaryPreference.JAIN, label: 'Jain' },
                { id: DietaryPreference.VEGAN, label: 'Vegan' },
                { id: DietaryPreference.ANY, label: 'Any' },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setDiet(opt.id)}
                  className={`py-2 px-2.5 text-xs rounded-2xl border text-center font-bold transition-all ${
                    diet === opt.id
                      ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-sm'
                      : 'bg-skyBrand-50/60 border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-sky-soft disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
