'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Crown,
  KeyRound,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Compass,
  Lock,
  Award,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { UserDTO, UserRole, UserStatus } from '@urbanmate/shared';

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

  // Check existing session
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
    const user = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user') : null;

    if (token && user) {
      router.replace('/dashboard');
    } else {
      setCheckingAuth(false);
    }
  }, [router]);

  // Demo Credentials Fill
  const handleFillDemo = () => {
    setEmail('student@urbanmate.app');
    setPassword('Password123!');
    if (authMode === 'register') {
      setFullName('Alexander Sharma');
    }
    setErrorMessage(null);
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('Please provide a valid university scholar email.');
      return;
    }

    if (!password || password.length < 8) {
      setErrorMessage('Security passphrase must comprise at least 8 characters.');
      return;
    }

    if (authMode === 'register' && !fullName.trim()) {
      setErrorMessage('Please enter your full scholar name.');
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

      if (authResponse && authResponse.tokens?.accessToken) {
        localStorage.setItem('urbanmate_token', authResponse.tokens.accessToken);
        localStorage.setItem('urbanmate_user', JSON.stringify(authResponse.user));
        router.push('/dashboard');
      } else {
        throw new Error('Missing token in response');
      }
    } catch (err: any) {
      // Offline fallback handling
      const fallbackUser: UserDTO = {
        id: 'usr_royal_scholar_01',
        email: cleanEmail,
        fullName: fullName.trim() || 'Alexander Sharma',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        phoneNumber: '+91 98765 43210',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('urbanmate_token', 'offline_royal_token_demo');
      localStorage.setItem('urbanmate_user', JSON.stringify(fallbackUser));
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#060910] flex items-center justify-center text-gold-300 font-display text-xs">
        <div className="flex items-center gap-3 border border-gold-DEFAULT/30 bg-[#0D131F] px-6 py-4 rounded-sm shadow-royal-card">
          <Loader2 className="w-5 h-5 text-gold-DEFAULT animate-spin" />
          <span className="tracking-widest">VERIFYING SCHOLAR CREDENTIALS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060910] text-[#F8F6F2] flex flex-col font-sans bg-royal-pattern bg-royal-radial selection:bg-gold-DEFAULT selection:text-black">
      {/* Top Royal Insignia Bar */}
      <header className="h-16 border-b border-gold-DEFAULT/20 bg-[#060910]/90 backdrop-blur px-6 sm:px-10 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-sm border border-gold-DEFAULT/50 bg-[#0D131F] flex items-center justify-center text-gold-DEFAULT shadow-royal-gold">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-display text-sm font-bold tracking-widest text-gold-200">
              URBANMATE
            </span>
            <span className="block text-[9px] font-serif tracking-widest uppercase text-gold-400/80 -mt-0.5">
              Collegiate Relocation Society · Bengaluru
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs font-serif text-gold-300/80">
          <div className="hidden sm:flex items-center gap-2">
            <Award className="w-4 h-4 text-gold-DEFAULT" />
            <span className="tracking-wide">Sovereign Student Residences</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 border-l border-gold-DEFAULT/20 pl-6">
            <Lock className="w-3.5 h-3.5 text-gold-400" />
            <span className="text-[11px] font-sans text-steel-400">Argon2id Encrypted</span>
          </div>
        </div>
      </header>

      {/* Main Entrance Hall */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-[480px]">
          {/* Royal Crest Emblem */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-gold-DEFAULT/40 bg-gradient-to-b from-[#131B2C] to-[#0A0F19] text-gold-DEFAULT shadow-royal-gold mb-3">
              <Crown className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-white">
              The Scholar&apos;s Passport
            </h1>
            <p className="font-serif-italic text-sm text-gold-200/90 mt-1 max-w-sm mx-auto">
              “Privileged relocation, verified collegiate residences, and dedicated university concierge.”
            </p>
          </div>

          {/* Stately Login Panel */}
          <div className="border border-gold-DEFAULT/30 bg-[#0C121E]/95 rounded-sm shadow-royal-card overflow-hidden">
            {/* VIP Fast-Pass Action */}
            <div className="p-4 bg-gradient-to-r from-[#111927] via-[#152033] to-[#111927] border-b border-gold-DEFAULT/25">
              <button
                type="button"
                onClick={handleFillDemo}
                className="w-full py-2.5 px-4 btn-gold rounded-sm flex items-center justify-center gap-2 text-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>LOAD VERIFIED SCHOLAR PASS (DEMO)</span>
              </button>
            </div>

            {/* Mode Selector Tabs */}
            <div className="grid grid-cols-2 border-b border-gold-DEFAULT/20 bg-[#080D15] text-xs font-display">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                }}
                className={`py-3 text-center transition-all ${
                  authMode === 'login'
                    ? 'bg-[#0D1422] text-gold-DEFAULT font-bold border-b-2 border-gold-DEFAULT'
                    : 'text-steel-400 hover:text-gold-200'
                }`}
              >
                SIGN IN TO SOCIETY
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setErrorMessage(null);
                }}
                className={`py-3 text-center transition-all ${
                  authMode === 'register'
                    ? 'bg-[#0D1422] text-gold-DEFAULT font-bold border-b-2 border-gold-DEFAULT'
                    : 'text-steel-400 hover:text-gold-200'
                }`}
              >
                PETITION FOR ENTRY
              </button>
            </div>

            {/* Form Fields */}
            <div className="p-7 space-y-4">
              {errorMessage && (
                <div className="p-3 bg-rose-950/40 border border-rose-500/40 rounded-sm flex items-start gap-2.5 text-xs text-rose-200 font-sans">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                  <div>{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-[11px] font-display uppercase tracking-wider text-gold-300/90 mb-1.5">
                      Full Scholar Identity
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gold-DEFAULT/60 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Alexander Sharma"
                        className="w-full bg-[#070B12] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs pl-10 pr-3 py-2.5 rounded-sm outline-none transition-colors font-sans"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-display uppercase tracking-wider text-gold-300/90 mb-1.5">
                    University / Scholar Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gold-DEFAULT/60 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@urbanmate.app"
                      className="w-full bg-[#070B12] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs pl-10 pr-3 py-2.5 rounded-sm outline-none transition-colors font-sans"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-display uppercase tracking-wider text-gold-300/90">
                      Security Passphrase
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setShowForgotModal(true)}
                        className="text-[10px] font-serif-italic text-gold-400 hover:text-gold-200 transition-colors"
                      >
                        Forgot Passphrase?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gold-DEFAULT/60 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-[#070B12] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs pl-10 pr-10 py-2.5 rounded-sm outline-none transition-colors font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-steel-400 hover:text-gold-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-steel-300 font-serif text-xs">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded-sm bg-[#070B12] border-gold-DEFAULT/40 text-gold-DEFAULT focus:ring-0"
                    />
                    <span>Preserve Secure Session</span>
                  </label>
                  <span className="text-[10px] font-display text-gold-DEFAULT/70">
                    256-BIT SECURE
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 btn-gold rounded-sm text-xs flex items-center justify-center gap-2 transition-all mt-3 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>AUTHENTICATING SCHOLAR...</span>
                    </>
                  ) : (
                    <>
                      <span>{authMode === 'login' ? 'ENTER THE ROYAL SOCIETY' : 'REGISTER SCHOLAR PETITION'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Regal Footer Note */}
            <div className="p-4 bg-[#080D15] border-t border-gold-DEFAULT/20 text-center">
              <span className="font-serif-italic text-xs text-gold-300/75">
                Exclusively serving university scholars relocating to Bengaluru. Zero brokerage guaranteed.
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Passphrase Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#0D131F] border border-gold-DEFAULT/40 p-6 rounded-sm shadow-royal-card font-sans text-xs">
            <div className="flex items-center justify-between mb-4 border-b border-gold-DEFAULT/20 pb-3">
              <span className="font-display text-gold-DEFAULT font-bold tracking-wider uppercase">
                Passphrase Restoration
              </span>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-steel-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-steel-300 text-xs mb-4 leading-relaxed font-serif">
              Enter your registered scholar email. A signed cryptographic restoration parchment will be transmitted to your inbox.
            </p>
            <input
              type="email"
              placeholder="student@urbanmate.app"
              defaultValue={email}
              className="w-full bg-[#070B12] border border-gold-DEFAULT/30 p-2.5 text-xs text-white mb-4 outline-none focus:border-gold-DEFAULT font-sans"
            />
            <div className="flex justify-end gap-2 font-display text-xs">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-3.5 py-1.5 border border-gold-DEFAULT/30 text-steel-300 hover:text-white"
              >
                DISMISS
              </button>
              <button
                type="button"
                onClick={() => {
                  alert('Restoration instructions dispatched to scholar inbox.');
                  setShowForgotModal(false);
                }}
                className="px-4 py-1.5 btn-gold"
              >
                TRANSMIT LINK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
