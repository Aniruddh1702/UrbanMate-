'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Mail, 
  User, 
  GraduationCap, 
  MapPin, 
  Building2, 
  ChevronRight,
  Loader2,
  Compass
} from 'lucide-react';
import { api } from '@/lib/api';

export default function AppEntryPage() {
  const router = useRouter();

  // Mode: 'login' | 'register'
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Check if existing token is valid
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  const handleFillDemo = () => {
    setEmail('student@urbanmate.app');
    setPassword('Password123!');
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      if (authMode === 'login') {
        const res = await api.auth.login({ email, password });
        if (res?.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', res.tokens.accessToken);
          setSuccessMessage('Credentials verified. Entering campus workspace...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 600);
        } else {
          throw new Error('Authentication succeeded but access token was not issued.');
        }
      } else {
        // Register flow
        const res = await api.auth.register({ email, password, fullName });
        if (res?.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', res.tokens.accessToken);
          setSuccessMessage('Student dossier created. Welcome to UrbanMate!');
          setTimeout(() => {
            router.push('/dashboard');
          }, 800);
        } else {
          throw new Error('Registration succeeded but session was not established.');
        }
      }
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Authentication failed. Please verify your credentials or click the One-Click Demo Pass.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col justify-between">
      {/* Top micro bar */}
      <header className="border-b border-sand-300 bg-sand-100/80 backdrop-blur-md px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-ink text-sand-100 flex items-center justify-center font-serif text-base font-bold">
              U
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-ink">
              UrbanMate
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-600 font-medium">
            <span className="w-2 h-2 rounded-full bg-sage-500 animate-pulse"></span>
            <span>Bengaluru Campus Registry</span>
          </div>
        </div>
      </header>

      {/* Main Split-Screen Hero */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Editorial Showcase */}
          <div className="hidden lg:flex lg:col-span-7 flex-col space-y-8 pr-6">
            <div className="space-y-4">
              <span className="editorial-badge bg-terracotta-50 text-terracotta border border-terracotta-200">
                <Sparkles className="w-3.5 h-3.5 text-terracotta" /> The Collegiate Relocation Society
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink leading-tight">
                Explore your new city. <br />
                <span className="italic font-normal text-terracotta font-serif">Build your new life.</span>
              </h1>
              <p className="text-sm text-ink-600 max-w-lg leading-relaxed">
                UrbanMate curates verified student accommodations, safe campus transit corridors, vetted local tiffin messes, and an intelligent AI Concierge for students moving to university.
              </p>
            </div>

            {/* Editorial Showcase Card with Photography */}
            <div className="editorial-card overflow-hidden bg-white relative">
              <div className="aspect-[16/9] w-full bg-sand-200 relative">
                <img
                  src="https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=1000&q=80"
                  alt="Student campus life"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent flex flex-col justify-end p-6 text-sand-100">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-terracotta-200">
                    Verified Campus Habitat
                  </span>
                  <h3 className="font-serif text-xl font-bold">
                    Christ University & Koramangala Cluster
                  </h3>
                  <p className="text-xs text-sand-200 mt-1 max-w-md">
                    100% vetted biometric hostels, scheduled BMTC shuttle connections, and hygienic meal plans.
                  </p>
                </div>
              </div>

              {/* Verified Trust Markers */}
              <div className="p-4 bg-sand-50 grid grid-cols-3 gap-3 border-t border-sand-200 text-xs">
                <div>
                  <span className="font-serif text-base font-bold text-ink block">1,240+</span>
                  <span className="text-[10px] text-ink-500 uppercase font-medium">Vetted Beds</span>
                </div>
                <div>
                  <span className="font-serif text-base font-bold text-ink block">42 Routes</span>
                  <span className="text-[10px] text-ink-500 uppercase font-medium">Transit Matrix</span>
                </div>
                <div>
                  <span className="font-serif text-base font-bold text-sage-700 block">99.4%</span>
                  <span className="text-[10px] text-ink-500 uppercase font-medium">Safety Score</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Premium Auth Card */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto">
            <div className="editorial-card p-6 sm:p-8 bg-white space-y-6">
              {/* Header & Tabs */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-serif font-bold text-ink">UrbanMate Scholar Access</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sage-50 text-sage-700 border border-sage-200">
                    Encrypted Session
                  </span>
                </div>

                <div className="flex items-center gap-1 p-1 bg-sand-100 rounded-lg border border-sand-200">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setErrorMessage(null);
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                      authMode === 'login'
                        ? 'bg-ink text-sand-100 shadow-sm'
                        : 'text-ink-600 hover:text-ink'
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
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all ${
                      authMode === 'register'
                        ? 'bg-ink text-sand-100 shadow-sm'
                        : 'text-ink-600 hover:text-ink'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              </div>

              {/* 1-Click Demo Pass Callout */}
              <div className="p-3 bg-terracotta-50 rounded-xl border border-terracotta-200 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-bold text-terracotta block">
                    Fast Demo Scholar Pass
                  </span>
                  <span className="text-[10px] text-ink-500 block">
                    student@urbanmate.app / Password123!
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="px-2.5 py-1.5 bg-terracotta text-white rounded text-xs font-semibold hover:bg-terracotta-600 transition-colors shadow-sm"
                >
                  Auto-Fill
                </button>
              </div>

              {/* Error / Success Feedback */}
              {errorMessage && (
                <div className="p-3 rounded-lg text-xs bg-red-50 text-red-800 border border-red-200">
                  {errorMessage}
                </div>
              )}
              {successMessage && (
                <div className="p-3 rounded-lg text-xs bg-sage-50 text-sage-800 border border-sage-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sage flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Auth Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-ink block">
                      Full Legal Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Ananya Sharma"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:outline-none focus:border-terracotta"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink block">
                    Student Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@urbanmate.app"
                      className="w-full pl-9 pr-3 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:outline-none focus:border-terracotta"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-ink block">
                      Account Password
                    </label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={handleFillDemo}
                        className="text-[11px] text-terracotta hover:underline"
                      >
                        Use Demo Pass?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-10 py-2 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:outline-none focus:border-terracotta"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-ink-600">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-sand-300 text-terracotta focus:ring-terracotta"
                    />
                    <span>Remember my device</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>{authMode === 'login' ? 'Sign In to Workspace' : 'Complete Registration'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center pt-2 border-t border-sand-200">
                <p className="text-[11px] text-ink-400">
                  Protected by UrbanMate Student Privacy Standards.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-sand-300 bg-sand-100 py-4 text-center text-xs text-ink-400">
        UrbanMate Collegiate Relocation Platform • Bengaluru Central Campus
      </footer>
    </div>
  );
}
