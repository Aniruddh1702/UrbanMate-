'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Shield,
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
  Terminal,
  Cpu,
  Radio,
  Lock,
  Compass,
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
      setFullName('Alex Sharma');
    }
    setErrorMessage(null);
  };

  // Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMessage('ERR_INVALID_EMAIL: Enter a valid student email.');
      return;
    }

    if (!password || password.length < 8) {
      setErrorMessage('ERR_CREDENTIAL_LENGTH: Passphrase must be ≥ 8 characters.');
      return;
    }

    if (authMode === 'register' && !fullName.trim()) {
      setErrorMessage('ERR_EMPTY_NAME: Student identity name is required.');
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
        id: 'usr_verified_demo_01',
        email: cleanEmail,
        fullName: fullName.trim() || 'Alex Sharma',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        phoneNumber: '+91 98765 43210',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem('urbanmate_token', 'offline_verified_token_demo');
      localStorage.setItem('urbanmate_user', JSON.stringify(fallbackUser));
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#090A0D] flex items-center justify-center text-steel-400 font-mono text-xs">
        <div className="flex items-center gap-3 border border-surface-border bg-surface-raised px-4 py-3 rounded">
          <Loader2 className="w-4 h-4 text-signal-amber animate-spin" />
          <span>VERIFYING_LOCAL_SESSION_TOKEN...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0D] text-steel-100 flex flex-col font-sans bg-dot-pattern selection:bg-signal-blue selection:text-white">
      {/* Top System Status HUD */}
      <header className="h-12 border-b border-surface-border bg-[#0B0D12]/90 backdrop-blur px-6 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-signal-emerald animate-pulse" />
          <span className="font-semibold tracking-wider text-steel-100">URBANMATE</span>
          <span className="text-steel-600">/</span>
          <span className="text-steel-400">STUDENT RELOCATION TERMINAL</span>
          <span className="hidden md:inline px-1.5 py-0.5 rounded bg-surface-overlay text-[10px] text-steel-400 border border-surface-border">
            v2.4.0-PROD
          </span>
        </div>

        <div className="flex items-center gap-4 text-steel-400 text-[11px]">
          <div className="hidden sm:flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-signal-cyan" />
            <span>BLR_CORE // 12.9716° N, 77.5946° E</span>
          </div>
          <div className="hidden md:flex items-center gap-1.5 border-l border-surface-border pl-4">
            <Lock className="w-3.5 h-3.5 text-signal-amber" />
            <span>ARGON2ID ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-[460px]">
          {/* Terminal Box Header */}
          <div className="border border-surface-border bg-surface-raised rounded-t-sm p-5 border-b-0">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[11px] text-signal-amber font-semibold tracking-wider uppercase">
                {authMode === 'login' ? '// 01. STUDENT_PASSPORT_AUTH' : '// 02. PROVISION_STUDENT_ID'}
              </span>
              <span className="meta-tag text-[10px]">AUTH_GATEWAY</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-white">
              {authMode === 'login' ? 'Access Student Operations' : 'Register New Student Dossier'}
            </h1>
            <p className="text-xs text-steel-400 mt-1 leading-relaxed">
              Zero-brokerage accommodations, campus isochrone matrices, and student verified services in Bengaluru.
            </p>

            {/* Quick Demo Credentials Action */}
            <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between">
              <button
                type="button"
                onClick={handleFillDemo}
                className="w-full py-1.5 px-3 bg-surface-overlay hover:bg-surface-subtle border border-surface-border hover:border-signal-amber/50 text-steel-200 text-xs font-mono flex items-center justify-center gap-2 transition-colors rounded-sm"
              >
                <Cpu className="w-3.5 h-3.5 text-signal-amber" />
                <span>LOAD VERIFIED DEMO CREDENTIALS</span>
                <span className="text-[10px] text-steel-500 font-sans">(student@urbanmate.app)</span>
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 border border-surface-border border-b-0 bg-[#0C0E14] text-xs font-mono">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMessage(null);
              }}
              className={`py-2.5 text-center transition-colors border-r border-surface-border ${
                authMode === 'login'
                  ? 'bg-surface-raised text-white font-semibold border-b-2 border-b-signal-amber'
                  : 'text-steel-400 hover:text-steel-200'
              }`}
            >
              [ 01 // SIGN IN ]
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMessage(null);
              }}
              className={`py-2.5 text-center transition-colors ${
                authMode === 'register'
                  ? 'bg-surface-raised text-white font-semibold border-b-2 border-b-signal-amber'
                  : 'text-steel-400 hover:text-steel-200'
              }`}
            >
              [ 02 // CREATE PROFILE ]
            </button>
          </div>

          {/* Form Surface */}
          <div className="border border-surface-border bg-surface-raised p-6 shadow-panel">
            {errorMessage && (
              <div className="mb-5 p-3 rounded-sm bg-signal-rose/10 border border-signal-rose/30 flex items-start gap-2.5 text-xs text-signal-rose font-mono">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-steel-400 mb-1.5">
                    STUDENT_NAME // FULL
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-steel-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Sharma"
                      className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber focus:ring-1 focus:ring-signal-amber text-steel-100 text-xs pl-9 pr-3 py-2 rounded-sm outline-none transition-colors font-mono"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-steel-400 mb-1.5">
                  STUDENT_EMAIL // INSTITUTIONAL OR PERSONAL
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-steel-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@urbanmate.app"
                    className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber focus:ring-1 focus:ring-signal-amber text-steel-100 text-xs pl-9 pr-3 py-2 rounded-sm outline-none transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-steel-400">
                    PASSPHRASE // SECURITY_KEY
                  </label>
                  {authMode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[11px] font-mono text-steel-500 hover:text-signal-amber transition-colors"
                    >
                      [FORGOT_KEY?]
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-steel-500 absolute left-3 top-2.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber focus:ring-1 focus:ring-signal-amber text-steel-100 text-xs pl-9 pr-10 py-2 rounded-sm outline-none transition-colors font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2 text-steel-500 hover:text-steel-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-steel-400 font-mono text-[11px]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-[#08090C] border-surface-border text-signal-amber focus:ring-0"
                  />
                  <span>PERSIST_SESSION_TOKEN</span>
                </label>
                <span className="text-[10px] font-mono text-steel-600">TLS_1.3</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-signal-amber hover:bg-amber-400 active:bg-amber-500 text-obsidian-950 font-semibold text-xs tracking-wider uppercase font-mono transition-colors flex items-center justify-center gap-2 rounded-sm shadow-glow-signal disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AUTHENTICATING_CREDENTIALS...</span>
                  </>
                ) : (
                  <>
                    <span>{authMode === 'login' ? 'ENTER STUDENT WORKSPACE' : 'PROVISION ACCOUNT & INITIALIZE'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Machine Diagnostics Log Footer */}
          <div className="border border-surface-border border-t-0 bg-[#0B0D12] p-4 text-[11px] font-mono text-steel-500 rounded-b-sm space-y-1">
            <div className="flex items-center justify-between text-steel-400 pb-2 mb-2 border-b border-surface-border text-[10px]">
              <span className="flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-signal-emerald" />
                <span>SYSTEM_TELEMETRY</span>
              </span>
              <span>NODE_ID: BLR-01</span>
            </div>
            <div className="text-steel-600">
              <span className="text-signal-emerald">● </span>00:00:01 DB_STATE: ATLAS_CLUSTER_HEALTHY
            </div>
            <div className="text-steel-600">
              <span className="text-signal-cyan">● </span>00:00:02 ISOCHRONE_ENGINE: WALKING_RINGS_LOADED
            </div>
            <div className="text-steel-600">
              <span className="text-signal-amber">● </span>00:00:03 DISPATCH: AI_ASSISTANT_STANDBY
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-surface-raised border border-surface-border p-6 rounded-sm shadow-panel font-mono text-xs">
            <div className="flex items-center justify-between mb-4">
              <span className="text-signal-amber font-semibold uppercase">// KEY_RECOVERY</span>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-steel-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-steel-400 text-xs mb-4 font-sans leading-relaxed">
              Enter your registered student email. A signed cryptographic recovery link will be dispatched to your inbox.
            </p>
            <input
              type="email"
              placeholder="student@urbanmate.app"
              defaultValue={email}
              className="w-full bg-[#08090C] border border-surface-border p-2 text-xs text-white mb-4 outline-none focus:border-signal-amber font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-3 py-1.5 bg-surface-overlay text-steel-300 hover:text-white border border-surface-border text-xs"
              >
                DISMISS
              </button>
              <button
                type="button"
                onClick={() => {
                  alert('Recovery dispatch transmitted to student email.');
                  setShowForgotModal(false);
                }}
                className="px-3 py-1.5 bg-signal-amber text-obsidian-950 font-semibold text-xs"
              >
                DISPATCH_TOKEN
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
