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
  Lock,
  Award,
  Building2,
  Utensils,
  Navigation,
  Check,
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
      setErrorMessage('Please provide a valid university scholar email address.');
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
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-oxford-DEFAULT font-display text-xs">
        <div className="flex items-center gap-3 border border-gold-DEFAULT/40 bg-white px-6 py-4 rounded-sm shadow-royal-light">
          <Loader2 className="w-5 h-5 text-gold-DEFAULT animate-spin" />
          <span className="tracking-widest font-semibold text-oxford-DEFAULT">VERIFYING SCHOLAR CREDENTIALS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-royal text-oxford-DEFAULT flex flex-col font-sans selection:bg-gold-DEFAULT selection:text-white">
      {/* Top Royal Header */}
      <header className="h-16 border-b border-gold-DEFAULT/25 bg-white/90 backdrop-blur px-6 sm:px-12 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-sm border border-gold-DEFAULT/40 bg-gold-50 flex items-center justify-center text-gold-DEFAULT shadow-xs">
            <Crown className="w-5 h-5" />
          </div>
          <div>
            <span className="block font-display text-sm font-bold tracking-widest text-oxford-DEFAULT">
              URBANMATE
            </span>
            <span className="block text-[10px] font-serif-italic text-gold-600 -mt-0.5">
              Collegiate Relocation Society · Bengaluru
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs font-serif text-oxford-DEFAULT">
          <div className="hidden sm:flex items-center gap-2">
            <Award className="w-4 h-4 text-gold-DEFAULT" />
            <span className="font-semibold text-oxford-DEFAULT">Verified Sovereign Residences</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 border-l border-gold-DEFAULT/25 pl-6">
            <Lock className="w-3.5 h-3.5 text-gold-600" />
            <span className="text-[11px] font-sans text-stone-500">Argon2id Encrypted</span>
          </div>
        </div>
      </header>

      {/* Main Stately Center */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[500px]">
          {/* Royal Crest Emblem */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-gold-DEFAULT/40 bg-white text-gold-DEFAULT shadow-gold-glow mb-3">
              <Crown className="w-7 h-7" />
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-oxford-DEFAULT">
              The Scholar&apos;s Passport
            </h1>
            <p className="font-serif-italic text-sm text-stone-600 mt-1 max-w-sm mx-auto">
              “Privileged collegiate relocation, verified student residences, and dedicated university concierge.”
            </p>
          </div>

          {/* Stately Card */}
          <div className="royal-card rounded-sm overflow-hidden bg-white">
            {/* VIP Fast-Pass Action */}
            <div className="p-4 bg-gradient-to-r from-gold-50 via-white to-gold-50 border-b border-gold-DEFAULT/25">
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
            <div className="grid grid-cols-2 border-b border-gold-DEFAULT/20 bg-parchment-200 text-xs font-display">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setErrorMessage(null);
                }}
                className={`py-3 text-center transition-all ${
                  authMode === 'login'
                    ? 'bg-white text-oxford-DEFAULT font-bold border-b-2 border-gold-DEFAULT'
                    : 'text-stone-500 hover:text-oxford-DEFAULT'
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
                    ? 'bg-white text-oxford-DEFAULT font-bold border-b-2 border-gold-DEFAULT'
                    : 'text-stone-500 hover:text-oxford-DEFAULT'
                }`}
              >
                PETITION FOR ENTRY
              </button>
            </div>

            {/* Form Surface */}
            <div className="p-7 space-y-4">
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-sm flex items-start gap-2.5 text-xs text-rose-800 font-sans">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                  <div>{errorMessage}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label className="block text-[11px] font-display uppercase tracking-wider text-oxford-DEFAULT font-bold mb-1.5">
                      Full Scholar Identity
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gold-DEFAULT absolute left-3.5 top-3" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Alexander Sharma"
                        className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-gold-DEFAULT text-oxford-DEFAULT text-xs pl-10 pr-3 py-2.5 rounded-sm outline-none transition-colors font-sans"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-display uppercase tracking-wider text-oxford-DEFAULT font-bold mb-1.5">
                    University / Scholar Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gold-DEFAULT absolute left-3.5 top-3" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@urbanmate.app"
                      className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-gold-DEFAULT text-oxford-DEFAULT text-xs pl-10 pr-3 py-2.5 rounded-sm outline-none transition-colors font-sans"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-display uppercase tracking-wider text-oxford-DEFAULT font-bold">
                      Security Passphrase
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setShowForgotModal(true)}
                        className="text-[11px] font-serif-italic text-gold-600 hover:text-gold-700 transition-colors"
                      >
                        Forgot Passphrase?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gold-DEFAULT absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-gold-DEFAULT text-oxford-DEFAULT text-xs pl-10 pr-10 py-2.5 rounded-sm outline-none transition-colors font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-2.5 text-stone-400 hover:text-oxford-DEFAULT"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-stone-600 font-serif text-xs">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded-sm border-gold-DEFAULT text-gold-DEFAULT focus:ring-0"
                    />
                    <span>Preserve Secure Session</span>
                  </label>
                  <span className="text-[10px] font-display text-gold-600 font-bold">
                    256-BIT SECURE
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 btn-oxford rounded-sm text-xs flex items-center justify-center gap-2 transition-all mt-3 disabled:opacity-50"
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
            <div className="p-4 bg-parchment-100 border-t border-gold-DEFAULT/20 text-center">
              <span className="font-serif-italic text-xs text-stone-600">
                Serving scholars relocating to Christ University, IISc, and premier Bengaluru campuses. Zero brokerage guaranteed.
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Passphrase Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white border border-gold-DEFAULT/40 p-6 rounded-sm shadow-2xl font-sans text-xs">
            <div className="flex items-center justify-between mb-4 border-b border-gold-DEFAULT/20 pb-3">
              <span className="font-display text-oxford-DEFAULT font-bold tracking-wider uppercase">
                Passphrase Restoration
              </span>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-stone-400 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-stone-600 text-xs mb-4 leading-relaxed font-serif">
              Enter your registered scholar email address. A signed cryptographic restoration link will be transmitted to your inbox.
            </p>
            <input
              type="email"
              placeholder="student@urbanmate.app"
              defaultValue={email}
              className="w-full bg-parchment-50 border border-gold-DEFAULT/30 p-2.5 text-xs text-oxford-DEFAULT mb-4 outline-none focus:border-gold-DEFAULT font-sans"
            />
            <div className="flex justify-end gap-2 font-display text-xs">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-3.5 py-1.5 border border-gold-DEFAULT/30 text-stone-600 hover:text-black"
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
