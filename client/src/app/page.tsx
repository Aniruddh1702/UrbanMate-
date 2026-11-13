'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Building2,
  UtensilsCrossed,
  TrainFront,
  Bot,
  AlertCircle,
  Loader2,
  Info,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { UserDTO, UserRole, UserStatus } from '@urbanmate/shared';

// Dynamic import for 3D Holographic AI Companion
const AIBuddyAvatar3D = dynamic(
  () => import('../components/3d/AIBuddyAvatar3D').then((m) => m.AIBuddyAvatar3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-12 h-12 rounded-full bg-[#135E5B]/20 animate-pulse flex items-center justify-center">
        <Bot className="w-6 h-6 text-[#E06D3B]" />
      </div>
    ),
  }
);

export default function AppEntryPage() {
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Status & Feedback
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Check if student is already authenticated
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
    const user = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user') : null;

    if (token && user) {
      router.replace('/dashboard');
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  // Quick Demo Credentials Fill
  const handleFillDemo = () => {
    setEmail('student@urbanmate.app');
    setPassword('Password123!');
    if (authMode === 'register') {
      setFullName('Alex Sharma');
    }
    setErrorMessage(null);
  };

  // Handle Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Please enter a valid student email address.');
      return;
    }

    if (!password || password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (authMode === 'register' && !fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    setLoading(true);

    try {
      let authResponse;
      if (authMode === 'register') {
        authResponse = await api.auth.register({
          email: cleanEmail,
          password,
          fullName: fullName.trim(),
        });
      } else {
        authResponse = await api.auth.login({
          email: cleanEmail,
          password,
        });
      }

      if (authResponse && authResponse.tokens && authResponse.tokens.accessToken) {
        localStorage.setItem('urbanmate_token', authResponse.tokens.accessToken);
        if (authResponse.tokens.refreshToken) {
          localStorage.setItem('urbanmate_refreshToken', authResponse.tokens.refreshToken);
        }
        localStorage.setItem('urbanmate_user', JSON.stringify(authResponse.user));
        window.dispatchEvent(new CustomEvent('auth-changed'));
        router.replace('/dashboard');
        return;
      }
    } catch (err: any) {
      // If server is in degraded offline mode (Atlas timeout), provide graceful local student session
      const errMsg = err?.message || '';
      if (
        errMsg.includes('buffering timed out') ||
        errMsg.includes('Failed to fetch') ||
        errMsg.includes('NetworkError') ||
        errMsg.includes('ENOTFOUND')
      ) {
        const fallbackUser: UserDTO = {
          id: 'usr-student-local',
          email: cleanEmail,
          fullName: fullName.trim() || cleanEmail.split('@')[0],
          role: UserRole.STUDENT,
          status: UserStatus.ACTIVE,
          isEmailVerified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem('urbanmate_token', 'local-demo-token');
        localStorage.setItem('urbanmate_user', JSON.stringify(fallbackUser));
        window.dispatchEvent(new CustomEvent('auth-changed'));
        router.replace('/dashboard');
        return;
      }

      setErrorMessage(
        err?.message || 'Authentication failed. Please verify your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0D4744] animate-spin" />
        <span className="text-xs font-semibold text-stone-600 tracking-wide">
          Verifying student session...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col justify-center items-center p-4 sm:p-6 lg:p-12 font-sans select-none">
      {/* Container Box inspired by curated.design */}
      <div className="w-full max-w-5xl rounded-3xl bg-white border border-[#E8E4DC] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        {/* LEFT BRAND PANEL (Editorial Deep Teal) */}
        <div className="lg:col-span-5 bg-[#0D4744] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle architectural ambient glow */}
          <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#135E5B]/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#E06D3B]/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top Brand Pill */}
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold text-white mb-8">
              <Compass className="w-4 h-4 text-[#E06D3B]" />
              <span>UrbanMate</span>
              <span className="text-white/40">•</span>
              <span className="text-emerald-300 text-[11px] font-medium">Student Relocation OS</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15] mb-4 text-white">
              Your buddy in every new city.
            </h1>
            <p className="text-sm text-[#A3D9D5] leading-relaxed mb-8">
              Sign in to enter your personalized student workspace. Shortlist verified campus PGs, manage meal subscriptions, and navigate city transit.
            </p>

            {/* Core Feature List */}
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center gap-3 text-stone-200">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-[#E06D3B]" />
                </div>
                <span>100% verified student accommodations within 15 min of campus</span>
              </div>

              <div className="flex items-center gap-3 text-stone-200">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-3.5 h-3.5 text-[#E06D3B]" />
                </div>
                <span>Direct hostel meal dabba plans & student laundry pickups</span>
              </div>

              <div className="flex items-center gap-3 text-stone-200">
                <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <TrainFront className="w-3.5 h-3.5 text-[#E06D3B]" />
                </div>
                <span>Campus feeder buses, fair-meter autos, and 24/7 SOS hotlines</span>
              </div>
            </div>
          </div>

          {/* Bottom 3D Holographic Companion Pill */}
          <div className="relative z-10 pt-8 mt-8 border-t border-white/15 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center overflow-hidden shrink-0 shadow-inner">
              <AIBuddyAvatar3D state="idle" className="w-12 h-12" />
            </div>
            <div>
              <span className="block text-xs font-bold text-white">24/7 Grounded AI Relocation Buddy</span>
              <span className="text-[11px] text-[#A3D9D5]">Ready to answer questions in your new city</span>
            </div>
          </div>
        </div>

        {/* RIGHT FORM PANEL (Clean Ivory / Editorial Application Login) */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between bg-[#FBF9F5]">
          <div>
            {/* Header with Switcher Tabs */}
            <div className="flex items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">
                  {authMode === 'login' ? 'Sign in to UrbanMate' : 'Create Student Account'}
                </h2>
                <p className="text-xs text-stone-500 mt-1">
                  {authMode === 'login'
                    ? 'Enter your credentials to access your student command deck'
                    : 'Get started with zero-brokerage campus relocation'}
                </p>
              </div>

              {/* Mode Toggle Button */}
              <div className="p-1 rounded-xl bg-[#F5F2EB] border border-[#E8E4DC] flex items-center gap-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    authMode === 'login'
                      ? 'bg-white text-[#0D4744] shadow-xs'
                      : 'text-stone-500 hover:text-[#1A1A1A]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMessage(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    authMode === 'register'
                      ? 'bg-white text-[#0D4744] shadow-xs'
                      : 'text-stone-500 hover:text-[#1A1A1A]'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {/* Error Message Banner */}
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span className="flex-1 font-medium">{errorMessage}</span>
                <button
                  onClick={() => setErrorMessage(null)}
                  className="text-rose-400 hover:text-rose-700 transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}

            {/* Main Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name field (Register only) */}
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Student Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:ring-2 focus:ring-[#0D4744]/10 text-xs text-[#1A1A1A] bg-white transition outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Email Address field */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Student Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@college.edu or personal email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:ring-2 focus:ring-[#0D4744]/10 text-xs text-[#1A1A1A] bg-white transition outline-none"
                  />
                </div>
              </div>

              {/* Password field */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-stone-700">Password</label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[11px] font-semibold text-[#0D4744] hover:text-[#E06D3B] transition"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:ring-2 focus:ring-[#0D4744]/10 text-xs text-[#1A1A1A] bg-white transition outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-stone-400 hover:text-stone-700 absolute right-3 top-1/2 -translate-y-1/2 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-[#0D4744] focus:ring-[#0D4744] border-stone-300"
                  />
                  <span>Keep me signed in on this device</span>
                </label>

                {/* 1-Click Demo Fill Pill */}
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E06D3B]/10 hover:bg-[#E06D3B]/20 text-[#E06D3B] text-[11px] font-bold transition"
                  title="Prefill demo credentials for instant login"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Demo Fill</span>
                </button>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white font-extrabold text-sm shadow-md transition active:scale-98 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>{authMode === 'login' ? 'Open Student Workspace' : 'Create My Account'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer Note */}
          <div className="pt-6 mt-6 border-t border-[#E8E4DC] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-stone-500">
            <span>UrbanMate 2.0 • University Relocation Platform</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3 h-3" />
                SSL Verified
              </span>
              <span>100% Zero Brokerage</span>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl border border-[#E8E4DC] p-6 max-w-sm w-full shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#0D4744]">
                  <Info className="w-4 h-4" />
                  <span>Student Password Recovery</span>
                </div>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="p-1 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed mb-4">
                To reset your password, please contact your university campus admin or use your demo credentials:
              </p>
              <div className="p-3 rounded-xl bg-[#F5F2EB] border border-[#E8E4DC] text-xs font-mono mb-4 text-[#1A1A1A]">
                <div>Email: student@urbanmate.app</div>
                <div>Pass: Password123!</div>
              </div>
              <button
                onClick={() => {
                  handleFillDemo();
                  setShowForgotModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#0D4744] text-white text-xs font-bold hover:bg-[#093533] transition"
              >
                Use Demo Credentials
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
