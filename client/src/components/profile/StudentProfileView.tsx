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
  AlertCircle,
  QrCode,
  Compass,
  Clock,
  Sparkle,
  Phone,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  HeartHandshake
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
  const [course, setCourse] = useState(profile?.course || 'B.Tech Computer Science & Engineering');
  const [graduationYear, setGraduationYear] = useState<number>(profile?.graduationYear || 2026);
  const [minRent, setMinRent] = useState<number>(profile?.budget?.minRent || 8000);
  const [maxRent, setMaxRent] = useState<number>(profile?.budget?.maxRent || 16000);
  const [diet, setDiet] = useState<DietaryPreference>(profile?.lifestyle?.diet || DietaryPreference.VEGETARIAN);
  const [sleepSchedule, setSleepSchedule] = useState<SleepSchedule>(profile?.lifestyle?.sleepSchedule || SleepSchedule.FLEXIBLE);
  const [cleanliness, setCleanliness] = useState<CleanlinessStandard>(profile?.lifestyle?.cleanliness || CleanlinessStandard.STRICT);
  const [smoking, setSmoking] = useState<boolean>(profile?.lifestyle?.smoking || false);
  const [drinking, setDrinking] = useState<boolean>(profile?.lifestyle?.drinking || false);

  const [hometown, setHometown] = useState('New Delhi, NCR');
  const [preferredGate, setPreferredGate] = useState('Gate 2 (SG Palya Main)');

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedbackMsg(null);

    try {
      const payload: Partial<StudentProfileDTO> = {
        collegeName,
        course,
        graduationYear: Number(graduationYear),
        budget: {
          minRent: Number(minRent),
          maxRent: Number(maxRent),
        },
        lifestyle: {
          diet,
          sleepSchedule,
          cleanliness,
          smoking,
          drinking,
        },
      };

      const res = await api.profile.update(payload);
      if (res) {
        onProfileUpdated(res);
        setFeedbackMsg({
          type: 'success',
          text: 'Scholar Passport & Relocation Matrix successfully updated!',
        });
      }
    } catch (err: any) {
      setFeedbackMsg({
        type: 'error',
        text: err?.message || 'Failed to save profile changes. Please try again.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* 1. DIGITAL SCHOLAR PASSPORT / ID CARD FORMAT */}
      <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm overflow-hidden">
        {/* Passport Card Header Banner */}
        <div className="h-32 sm:h-36 bg-gradient-to-r from-navyText via-skyBrand-800 to-skyBrand-600 relative p-6 flex flex-col justify-between text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center font-bold text-xs">
                U
              </div>
              <span className="font-heading font-extrabold text-sm tracking-wider uppercase">
                UrbanMate Scholar Passport
              </span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/90 text-white backdrop-blur-md flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Matriculated Scholar
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] uppercase font-bold text-skyBrand-200 tracking-wider">Institution</p>
              <p className="font-heading font-extrabold text-sm sm:text-base text-white">{collegeName}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold text-skyBrand-200 tracking-wider">Scholar ID</p>
              <p className="font-mono font-bold text-xs sm:text-sm text-white">#UM-2026-CS88</p>
            </div>
          </div>
        </div>

        {/* Passport Card Body Strip */}
        <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-skyBrand-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white font-heading font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-white">
              {user?.fullName?.charAt(0) || 'S'}
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-navyText">
                {user?.fullName || 'Scholar'}
              </h2>
              <p className="text-xs text-navyText-500 font-medium">
                {course} • Class of {graduationYear}
              </p>
              <p className="text-[11px] text-skyBrand-600 font-semibold mt-0.5">
                {user?.email || 'student@urbanmate.app'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-skyBrand-50 rounded-xl border border-skyBrand-100 flex items-center gap-2">
              <QrCode className="w-8 h-8 text-skyBrand-600" />
              <div className="text-[10px] leading-tight text-navyText-500 font-medium">
                <span className="font-bold text-navyText block">Digital ID Pass</span>
                <span>Gate 1 & 2 Access</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SCHOLAR PREFERENCES & ROOMMATE COMPATIBILITY FORM */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Feedback Alert */}
        {feedbackMsg && (
          <div
            className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-bold animate-in fade-in duration-200 ${
              feedbackMsg.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-roseBrand-50 border-roseBrand-200 text-roseBrand-800'
            }`}
          >
            {feedbackMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-roseBrand-600 shrink-0" />
            )}
            <span>{feedbackMsg.text}</span>
          </div>
        )}

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section A: Academic & Campus Anchors */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-skyBrand-50">
              <GraduationCap className="w-4 h-4 text-skyBrand-500" />
              <h3 className="font-heading font-bold text-sm text-navyText">
                Campus & Relocation Details
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-navyText mb-1 block">University / Campus</label>
                <input
                  type="text"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-navyText mb-1 block">Course / Degree Program</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-navyText mb-1 block">Graduation Year</label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-navyText mb-1 block">Preferred Gate</label>
                  <input
                    type="text"
                    value={preferredGate}
                    onChange={(e) => setPreferredGate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-navyText mb-1 block">Monthly Rental Target (INR)</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-navyText-400 font-bold">₹</span>
                    <input
                      type="number"
                      value={minRent}
                      onChange={(e) => setMinRent(Number(e.target.value))}
                      placeholder="Min"
                      className="w-full pl-7 pr-3 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                    />
                  </div>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-navyText-400 font-bold">₹</span>
                    <input
                      type="number"
                      value={maxRent}
                      onChange={(e) => setMaxRent(Number(e.target.value))}
                      placeholder="Max"
                      className="w-full pl-7 pr-3 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section B: Roommate Compatibility Radar */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-skyBrand-50">
              <HeartHandshake className="w-4 h-4 text-skyBrand-500" />
              <h3 className="font-heading font-bold text-sm text-navyText">
                Roommate Compatibility Matrix
              </h3>
            </div>

            <div className="space-y-4 text-xs">
              {/* Chronotype / Sleep */}
              <div>
                <label className="font-bold text-navyText mb-1.5 flex items-center justify-between">
                  <span>Sleep & Study Chronotype</span>
                  <span className="text-[11px] text-skyBrand-600 font-semibold">{sleepSchedule}</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSleepSchedule(SleepSchedule.EARLY_BIRD)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      sleepSchedule === SleepSchedule.EARLY_BIRD
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 mx-auto mb-1 text-amber-500" />
                    <span>Early Bird</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSleepSchedule(SleepSchedule.NIGHT_OWL)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      sleepSchedule === SleepSchedule.NIGHT_OWL
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5 mx-auto mb-1 text-indigo-500" />
                    <span>Night Owl</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSleepSchedule(SleepSchedule.FLEXIBLE)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      sleepSchedule === SleepSchedule.FLEXIBLE
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 mx-auto mb-1 text-skyBrand-500" />
                    <span>Flexible</span>
                  </button>
                </div>
              </div>

              {/* Dietary preference */}
              <div>
                <label className="font-bold text-navyText mb-1.5 block">Dietary Lifestyle</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setDiet(DietaryPreference.VEGETARIAN)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      diet === DietaryPreference.VEGETARIAN
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    🌱 Pure Veg
                  </button>

                  <button
                    type="button"
                    onClick={() => setDiet(DietaryPreference.NON_VEGETARIAN)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      diet === DietaryPreference.NON_VEGETARIAN
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    🍗 Non-Veg
                  </button>

                  <button
                    type="button"
                    onClick={() => setDiet(DietaryPreference.VEGAN)}
                    className={`p-2 rounded-xl border text-center transition-all ${
                      diet === DietaryPreference.VEGAN
                        ? 'border-skyBrand-500 bg-skyBrand-50 font-bold text-navyText shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    🥑 Vegan / Jain
                  </button>
                </div>
              </div>

              {/* Cleanliness Standard */}
              <div>
                <label className="font-bold text-navyText mb-1.5 block">Cleanliness Standard</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCleanliness(CleanlinessStandard.STRICT)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      cleanliness === CleanlinessStandard.STRICT
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    <div className="text-xs">✨ Strict / Immaculate</div>
                    <div className="text-[10px] text-navyText-400 font-normal">Daily tidy room & desk</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCleanliness(CleanlinessStandard.MODERATE)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      cleanliness === CleanlinessStandard.MODERATE
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    <div className="text-xs">🛋️ Moderate / Relaxed</div>
                    <div className="text-[10px] text-navyText-400 font-normal">Weekend cleaning cycles</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-skyBrand-500 hover:bg-skyBrand-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Synchronizing Passport...' : 'Save Scholar Passport'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
