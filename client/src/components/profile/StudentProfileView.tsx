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
  Calendar, 
  Moon, 
  Sun, 
  Utensils, 
  Sparkle, 
  Bell, 
  Lock, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  Camera,
  Coffee,
  DollarSign
} from 'lucide-react';
import { 
  UserDTO, 
  StudentProfileDTO, 
  DietaryPreference, 
  SleepSchedule, 
  CleanlinessStandard, 
  VerificationStatus 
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
  // Local editable form state initialized from backend data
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

  // Extended student fields
  const [hometown, setHometown] = useState('New Delhi, NCR');
  const [currentLocality, setCurrentLocality] = useState('Koramangala 5th Block');
  const [phone, setPhone] = useState(user?.phoneNumber || '+91 98765 43210');

  // Preferences
  const [notifyWhatsApp, setNotifyWhatsApp] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [profileVisibleToClassmates, setProfileVisibleToClassmates] = useState(true);

  // State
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
        text: 'Your student dossier has been successfully recorded on the campus registry.',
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
      {/* Editorial Profile Header with Cover Image */}
      <div className="editorial-card overflow-hidden bg-white">
        {/* Cover Canvas */}
        <div className="h-44 sm:h-52 bg-gradient-to-r from-ink-900 via-ink-800 to-terracotta-700 relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1200&q=80"
            alt="University Campus Banner"
            className="w-full h-full object-cover opacity-35 mix-blend-overlay"
          />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="editorial-badge bg-white/90 text-ink text-[10px] backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-sage" /> Vetted Scholar ID: #{user?.id?.slice(0, 8) || 'UM-8821'}
            </span>
          </div>
        </div>

        {/* Profile Avatar & Identity Row */}
        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-14 mb-4">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-2xl bg-white p-1.5 shadow-card border border-sand-300 relative group">
                <div className="w-full h-full rounded-xl bg-ink text-sand-100 flex items-center justify-center font-serif text-3xl font-bold">
                  {user?.fullName?.charAt(0) || 'S'}
                </div>
                <div className="absolute bottom-0 right-0 p-1 bg-sage text-white rounded-full border-2 border-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl font-bold text-ink">
                    {user?.fullName || 'Scholar'}
                  </h1>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sage-50 text-sage-700 border border-sage-200">
                    Verified Student
                  </span>
                </div>
                <p className="text-xs text-ink-500 font-medium">
                  {user?.email} • Member since {new Date(user?.createdAt || Date.now()).getFullYear()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onNavigateToSaved}
                className="px-3.5 py-2 bg-sand-100 border border-sand-300 text-ink-700 rounded-lg text-xs font-semibold hover:bg-sand-200 transition-colors"
              >
                View Saved Places
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-4 py-2 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Updating...' : 'Save Dossier'}</span>
              </button>
            </div>
          </div>

          {/* Toast feedback */}
          {feedbackMsg && (
            <div
              className={`p-3 rounded-lg text-xs flex items-center gap-2 mb-4 ${
                feedbackMsg.type === 'success'
                  ? 'bg-sage-50 text-sage-800 border border-sage-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {feedbackMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-sage flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
          )}

          {/* Quick Stats Pill Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-sand-200 text-xs">
            <div className="p-2.5 bg-sand-50 rounded-lg">
              <span className="text-[10px] uppercase font-semibold text-ink-400 block">Institution</span>
              <span className="font-semibold text-ink truncate block">{collegeName}</span>
            </div>
            <div className="p-2.5 bg-sand-50 rounded-lg">
              <span className="text-[10px] uppercase font-semibold text-ink-400 block">Course</span>
              <span className="font-semibold text-ink truncate block">{course}</span>
            </div>
            <div className="p-2.5 bg-sand-50 rounded-lg">
              <span className="text-[10px] uppercase font-semibold text-ink-400 block">Target Budget</span>
              <span className="font-semibold text-ink block font-serif">₹{minRent.toLocaleString('en-IN')} - ₹{maxRent.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-2.5 bg-sand-50 rounded-lg">
              <span className="text-[10px] uppercase font-semibold text-ink-400 block">Living Locality</span>
              <span className="font-semibold text-ink truncate block">{currentLocality}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Profile Editor Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Academic & University Affiliation */}
        <div className="editorial-card p-6 bg-white space-y-4">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <GraduationCap className="w-5 h-5 text-terracotta" />
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">Academic Affiliation</h2>
              <p className="text-xs text-ink-500">Your registered educational institution and degree credentials.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-ink block">College or University Campus</label>
              <input
                type="text"
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:border-terracotta focus:outline-none"
                placeholder="e.g. Christ University Central Campus"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Graduation Year</label>
              <input
                type="number"
                value={graduationYear}
                onChange={(e) => setGraduationYear(Number(e.target.value))}
                min="2024"
                max="2032"
                className="w-full px-3.5 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:border-terracotta focus:outline-none"
              />
            </div>

            <div className="md:col-span-3 space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Department / Degree Program</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:border-terracotta focus:outline-none"
                placeholder="e.g. B.Tech Computer Science & Engineering"
              />
            </div>
          </div>
        </div>

        {/* Relocation & Locality Details */}
        <div className="editorial-card p-6 bg-white space-y-4">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <MapPin className="w-5 h-5 text-terracotta" />
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">Hometown & Relocation Geography</h2>
              <p className="text-xs text-ink-500">Helps connect you with students migrating from similar regional hubs.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Hometown / State</label>
              <input
                type="text"
                value={hometown}
                onChange={(e) => setHometown(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:border-terracotta focus:outline-none"
                placeholder="e.g. Mumbai, Maharashtra"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink block">Current Living Locality in Bengaluru</label>
              <input
                type="text"
                value={currentLocality}
                onChange={(e) => setCurrentLocality(e.target.value)}
                className="w-full px-3.5 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:border-terracotta focus:outline-none"
                placeholder="e.g. Koramangala 5th Block"
              />
            </div>
          </div>
        </div>

        {/* Accommodation Budget & Roommate Lifestyle Compatibility */}
        <div className="editorial-card p-6 bg-white space-y-6">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <Sparkles className="w-5 h-5 text-terracotta" />
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">Roommate & Lifestyle Preferences</h2>
              <p className="text-xs text-ink-500">Used by AI Buddy and hostel wardens to match compatible flatmates.</p>
            </div>
          </div>

          {/* Budget Range Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink">Monthly Rent Allocation</span>
              <span className="text-xs font-serif font-bold text-terracotta">
                ₹{minRent.toLocaleString('en-IN')} — ₹{maxRent.toLocaleString('en-IN')} / mo
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-ink-400 block mb-1">Minimum Budget</span>
                <input
                  type="range"
                  min="5000"
                  max="20000"
                  step="500"
                  value={minRent}
                  onChange={(e) => setMinRent(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <span className="text-[10px] text-ink-400 block mb-1">Maximum Budget</span>
                <input
                  type="range"
                  min="10000"
                  max="40000"
                  step="1000"
                  value={maxRent}
                  onChange={(e) => setMaxRent(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Dietary Habits */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink block">Dietary Inclusions</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { id: DietaryPreference.VEGETARIAN, label: 'Vegetarian' },
                { id: DietaryPreference.NON_VEGETARIAN, label: 'Non-Vegetarian' },
                { id: DietaryPreference.JAIN, label: 'Jain Meal' },
                { id: DietaryPreference.VEGAN, label: 'Vegan' },
                { id: DietaryPreference.ANY, label: 'Any Diet' },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setDiet(opt.id)}
                  className={`py-2 px-2.5 text-xs rounded-lg border text-center transition-all ${
                    diet === opt.id
                      ? 'bg-ink text-sand-100 border-ink font-medium shadow-sm'
                      : 'bg-sand-50 border-sand-300 text-ink-600 hover:border-sand-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sleep Schedule & Cleanliness */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-ink block">Sleep Schedule</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: SleepSchedule.EARLY_BIRD, label: 'Early Bird' },
                  { id: SleepSchedule.NIGHT_OWL, label: 'Night Owl' },
                  { id: SleepSchedule.FLEXIBLE, label: 'Flexible' },
                ].map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => setSleepSchedule(s.id)}
                    className={`py-2 text-xs rounded-lg border text-center transition-all ${
                      sleepSchedule === s.id
                        ? 'bg-ink text-sand-100 border-ink font-medium'
                        : 'bg-sand-50 border-sand-300 text-ink-600'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-ink block">Cleanliness Standard</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: CleanlinessStandard.STRICT, label: 'Strict' },
                  { id: CleanlinessStandard.MODERATE, label: 'Moderate' },
                  { id: CleanlinessStandard.RELAXED, label: 'Relaxed' },
                ].map((c) => (
                  <button
                    type="button"
                    key={c.id}
                    onClick={() => setCleanliness(c.id)}
                    className={`py-2 text-xs rounded-lg border text-center transition-all ${
                      cleanliness === c.id
                        ? 'bg-ink text-sand-100 border-ink font-medium'
                        : 'bg-sand-50 border-sand-300 text-ink-600'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lifestyle Toggles */}
          <div className="pt-3 border-t border-sand-200 flex flex-wrap items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={smoking}
                onChange={(e) => setSmoking(e.target.checked)}
                className="rounded border-sand-300 text-terracotta focus:ring-terracotta"
              />
              <span className="text-xs text-ink-700">Open to smoking-friendly flatmates</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={drinking}
                onChange={(e) => setDrinking(e.target.checked)}
                className="rounded border-sand-300 text-terracotta focus:ring-terracotta"
              />
              <span className="text-xs text-ink-700">Open to social drinkers</span>
            </label>
          </div>
        </div>

        {/* Notifications & Privacy Settings */}
        <div className="editorial-card p-6 bg-white space-y-4">
          <div className="flex items-center gap-2 border-b border-sand-200 pb-3">
            <Bell className="w-5 h-5 text-terracotta" />
            <div>
              <h2 className="font-serif text-lg font-bold text-ink">Notifications & Privacy</h2>
              <p className="text-xs text-ink-500">Control how UrbanMate and campus contacts reach you.</p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-sand-50 rounded-lg">
              <div>
                <span className="text-xs font-semibold text-ink block">WhatsApp Warden & Emergency Alerts</span>
                <span className="text-[11px] text-ink-500">Receive instant booking confirmations and campus gate safety notices.</span>
              </div>
              <input
                type="checkbox"
                checked={notifyWhatsApp}
                onChange={(e) => setNotifyWhatsApp(e.target.checked)}
                className="w-4 h-4 text-terracotta rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-sand-50 rounded-lg">
              <div>
                <span className="text-xs font-semibold text-ink block">Campus Digest Email</span>
                <span className="text-[11px] text-ink-500">Weekly curated tiffin offers, BMTC route updates, and campus events.</span>
              </div>
              <input
                type="checkbox"
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
                className="w-4 h-4 text-terracotta rounded"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-sand-50 rounded-lg">
              <div>
                <span className="text-xs font-semibold text-ink block">Classmate Discovery</span>
                <span className="text-[11px] text-ink-500">Allow verified students from {collegeName} to see your roommate profile.</span>
              </div>
              <input
                type="checkbox"
                checked={profileVisibleToClassmates}
                onChange={(e) => setProfileVisibleToClassmates(e.target.checked)}
                className="w-4 h-4 text-terracotta rounded"
              />
            </div>
          </div>
        </div>

        {/* Submit Button Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-2.5 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving Changes...' : 'Save All Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
