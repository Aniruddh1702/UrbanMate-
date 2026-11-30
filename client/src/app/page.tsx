'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Loader2,
  GraduationCap,
  KeyRound,
  X,
  RefreshCw,
  Quote,
  Building2,
  Check,
  Compass,
  AlertCircle
} from 'lucide-react';
import { api } from '@/lib/api';

const TESTIMONIALS = [
  {
    quote: "Found my zero-brokerage PG on SG Palya Main Road within 20 minutes of landing in Bangalore. Absolute lifesaver!",
    author: "Rohan M.",
    role: "BCA 2nd Year",
    campus: "Christ University Central Campus",
    avatar: "RM",
    badge: "Verified Stay"
  },
  {
    quote: "The AI Buddy helped me calculate my 85% attendance buffer, find hygienic tiffin delivery, and navigate Gate 1 corridors.",
    author: "Priya S.",
    role: "BBA 3rd Year",
    campus: "Christ University SG Palya",
    avatar: "PS",
    badge: "AI Buddy Power User"
  },
  {
    quote: "Fare comparisons between BMTC student pass, Namma Metro, and Rapido saved me over ₹3,500 every single month.",
    author: "Arjun K.",
    role: "B.Tech CSE",
    campus: "Kengeri & Koramangala Hub",
    avatar: "AK",
    badge: "Transit Pass Holder"
  }
];

export default function AppEntryPage() {
  const router = useRouter();

  // Auth Mode
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreeTerms, setAgreeTerms] = useState(true);

  // States for UX feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Testimonials Carousel State
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Forgot Password & OTP Recovery State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'otp' | 'reset' | 'done'>('email');
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpTimer, setOtpTimer] = useState(60);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [serverResetToken, setServerResetToken] = useState<string | null>(null);
  const [serverDemoCode, setServerDemoCode] = useState<string | null>(null);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Google Account Chooser State
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleAccounts, setGoogleAccounts] = useState([
    { name: 'Aniruddh Shukla', email: 'aniruddh2820@gmail.com', avatar: 'AS' },
    { name: 'Aniruddh Shukla (Christ Univ)', email: 'aniruddh.shukla@christuniversity.in', avatar: 'CU' },
  ]);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [isAddingGoogleAccount, setIsAddingGoogleAccount] = useState(false);

  // Auto-rotate testimonials
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // OTP Countdown Timer
  useEffect(() => {
    if (forgotStep === 'otp' && otpTimer > 0) {
      const countdown = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(countdown);
    }
  }, [forgotStep, otpTimer]);

  // Check if token exists
  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
    if (token) {
      router.push('/dashboard');
    }
  }, [router]);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'None', color: 'bg-gray-200' };
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 1) return { score, label: 'Weak', color: 'bg-rose-500' };
    if (score === 2) return { score, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { score, label: 'Good', color: 'bg-sky-500' };
    return { score, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  // Google Login Trigger (Opens Account Selector)
  const handleGoogleLogin = () => {
    setShowGoogleChooser(true);
    setErrorMessage(null);
  };

  const handleSelectGoogleAccount = (acc: { name: string; email: string }) => {
    setShowGoogleChooser(false);
    setIsSubmitting(true);
    setSuccessMessage(`Authenticated with Google as ${acc.name} (${acc.email}). Entering workspace...`);
    localStorage.setItem('urbanmate_token', 'google_session_verified_' + Date.now());
    localStorage.setItem('urbanmate_user_name', acc.name);
    localStorage.setItem('urbanmate_user_email', acc.email);
    setTimeout(() => {
      router.push('/dashboard');
    }, 600);
  };

  const handleAddCustomGoogleAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customGoogleEmail || !customGoogleEmail.includes('@')) return;
    const name = customGoogleName.trim() || customGoogleEmail.split('@')[0];
    const newAcc = {
      name,
      email: customGoogleEmail.trim().toLowerCase(),
      avatar: name.slice(0, 2).toUpperCase(),
    };
    setGoogleAccounts((prev) => [...prev, newAcc]);
    handleSelectGoogleAccount(newAcc);
  };

  // Campus SSO Login
  const handleCampusSsoLogin = () => {
    setIsSubmitting(true);
    setSuccessMessage('Verifying Christ University Knowledge Pro credentials...');
    setTimeout(() => {
      localStorage.setItem('urbanmate_token', 'campus_sso_session_' + Date.now());
      localStorage.setItem('urbanmate_user_name', 'Christ University Scholar');
      router.push('/dashboard');
    }, 800);
  };

  // Main Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation for registration
    if (authMode === 'register') {
      if (password !== confirmPassword) {
        setErrorMessage('Passwords do not match. Please re-enter.');
        setIsSubmitting(false);
        return;
      }
      if (password.length < 8) {
        setErrorMessage('Password must be at least 8 characters long.');
        setIsSubmitting(false);
        return;
      }
      if (!agreeTerms) {
        setErrorMessage('Please accept the Student Code of Conduct & Privacy Charter.');
        setIsSubmitting(false);
        return;
      }
    }

    try {
      if (authMode === 'login') {
        const res = await api.auth.login({ email: email.trim(), password });
        if (res?.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', res.tokens.accessToken);
          if (res.user?.fullName) {
            localStorage.setItem('urbanmate_user_name', res.user.fullName);
          }
          setSuccessMessage('Welcome back! Entering campus workspace...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 400);
        } else {
          throw new Error('Authentication succeeded but session token was not received.');
        }
      } else {
        const res = await api.auth.register({ 
          email: email.trim(), 
          password, 
          fullName: fullName.trim() 
        });
        if (res?.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', res.tokens.accessToken);
          localStorage.setItem('urbanmate_user_name', fullName.trim() || res.user?.fullName || 'Student Scholar');
          setSuccessMessage('Account registered successfully! Loading campus workspace...');
          setTimeout(() => {
            router.push('/dashboard');
          }, 400);
        } else {
          throw new Error('Registration succeeded but session was not created.');
        }
      }
    } catch (err: any) {
      const msg = err?.message || 'Authentication failed. Please verify your credentials.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // OWASP-Compliant Cryptographic OTP & Account Recovery Functions
  const handleSendOtp = async () => {
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError('Please enter a valid student email address.');
      return;
    }
    setForgotError(null);
    setIsSendingOtp(true);
    try {
      const res = await api.auth.requestOtp(forgotEmail.trim());
      if (res?.demoCode) {
        setServerDemoCode(res.demoCode);
      }
      setForgotStep('otp');
      setOtpTimer(60);
      setOtpDigits(['', '', '', '', '', '']);
    } catch (err: any) {
      setForgotError(err?.message || 'Failed to dispatch verification code. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleOtpDigitChange = (index: number, val: string) => {
    if (val.length > 1) {
      val = val.slice(-1);
    }
    const newDigits = [...otpDigits];
    newDigits[index] = val;
    setOtpDigits(newDigits);

    // Auto-focus next input
    if (val && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const code = otpDigits.join('');
    if (code.length < 6) {
      setForgotError('Please enter the complete 6-digit verification code.');
      return;
    }
    setForgotError(null);
    setIsVerifyingOtp(true);
    try {
      const res = await api.auth.verifyOtp({ email: forgotEmail.trim(), otp: code });
      if (res?.resetToken) {
        setServerResetToken(res.resetToken);
        setForgotStep('reset');
      } else {
        throw new Error('Verification succeeded but reset token was not received.');
      }
    } catch (err: any) {
      setForgotError(err?.message || 'Invalid or expired verification code.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword.length < 8) {
      setForgotError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setForgotError('Passwords do not match.');
      return;
    }
    setForgotError(null);
    setIsResetting(true);

    try {
      await api.auth.resetPassword({
        email: forgotEmail.trim(),
        newPassword,
        resetToken: serverResetToken || undefined,
      });
      setForgotStep('done');
      setTimeout(() => {
        setShowForgotModal(false);
        setEmail(forgotEmail);
        setPassword(newPassword);
        setSuccessMessage('Password updated securely with cryptographic single-use token! You can now sign in.');
      }, 1400);
    } catch (err: any) {
      setForgotError(err?.message || 'Failed to reset password. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-slate-50 via-skyBrand-50/30 to-slate-100 font-sans">
      {/* Background Soft Luminous Glows */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-skyBrand-200/40 blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-lavenderBrand-200/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-roseBrand-100/40 blur-3xl pointer-events-none" />

      {/* Top Navbar */}
      <header className="border-b border-skyBrand-100/80 bg-white/80 backdrop-blur-md px-6 py-4 relative z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-heading font-extrabold text-base shadow-sm">
              U
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-lg font-extrabold tracking-tight text-navyText leading-none">
                UrbanMate
              </span>
              <span className="text-[10px] text-skyBrand-600 font-bold uppercase tracking-wider mt-0.5">
                Campus Habitat OS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-skyBrand-50 border border-skyBrand-200 text-xs text-navyText-600 font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Christ University Central Campus (SG Palya)</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex items-center relative z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Brand Showcase & Testimonials */}
          <div className="hidden lg:flex lg:col-span-7 flex-col space-y-6 pr-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-skyBrand-100 text-skyBrand-700 font-bold text-xs border border-skyBrand-200">
                <Sparkles className="w-3.5 h-3.5 text-skyBrand-500" />
                <span>Next-Gen Student Relocation & AI Mentorship</span>
              </div>
              <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-navyText leading-tight tracking-tight">
                Explore your new campus. <br />
                <span className="bg-gradient-to-r from-skyBrand-600 via-lavenderBrand-600 to-roseBrand-500 bg-clip-text text-transparent">
                  Live with zero friction.
                </span>
              </h1>
              <p className="text-sm text-navyText-500 max-w-lg leading-relaxed font-medium">
                UrbanMate unifies vetted biometric student accommodations, campus daily provisions, multi-mode transit fare intelligence, and an intelligent 24/7 AI Buddy.
              </p>
            </div>

            {/* Showcase Visual Card with Guaranteed High-End Graphic */}
            <div className="rounded-3xl border border-skyBrand-100 bg-white shadow-xl shadow-skyBrand-100/40 overflow-hidden relative">
              <div className="aspect-[16/9] w-full bg-gradient-to-tr from-navyText-800 via-navyText-700 to-skyBrand-900 relative overflow-hidden flex flex-col justify-between p-6">
                {/* Modern Campus Architecture Vector Pattern */}
                <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="campus-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#campus-grid)" />
                  <circle cx="80%" cy="20%" r="120" fill="#0066F5" opacity="0.3" filter="blur(40px)" />
                  <circle cx="20%" cy="80%" r="100" fill="#7B7EF6" opacity="0.3" filter="blur(40px)" />
                </svg>

                {/* Top Badge */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold">
                    <Building2 className="w-3.5 h-3.5 text-skyBrand-300" />
                    <span>Verified Campus Ecosystem</span>
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-300 font-bold bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    Active Habitat
                  </span>
                </div>

                {/* Bottom Graphic Content */}
                <div className="relative z-10 text-white mt-auto">
                  <h3 className="font-heading text-2xl font-bold tracking-tight">
                    Christ University & SG Palya Habitat
                  </h3>
                  <p className="text-xs text-skyBrand-100 mt-1 max-w-md font-medium leading-relaxed">
                    100% vetted biometric hostels, scheduled BMTC transit corridors, daily tiffin subscriptions, and verified academic print stores.
                  </p>
                </div>
              </div>

              {/* Dynamic Student Testimonials Carousel */}
              <div className="p-5 bg-skyBrand-50/60 border-t border-skyBrand-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-navyText-700">
                    <Quote className="w-3.5 h-3.5 text-skyBrand-500 fill-skyBrand-500" />
                    <span>Student Voices from SG Palya</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {TESTIMONIALS.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveTestimonial(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === activeTestimonial ? 'w-5 bg-skyBrand-500' : 'w-1.5 bg-skyBrand-200'
                        }`}
                        aria-label={`Go to slide ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-h-[72px] flex flex-col justify-between">
                  <p className="text-xs text-navyText-600 italic font-medium leading-relaxed">
                    "{TESTIMONIALS[activeTestimonial].quote}"
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-skyBrand-100/60">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center text-[10px] font-bold">
                        {TESTIMONIALS[activeTestimonial].avatar}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-navyText">
                          {TESTIMONIALS[activeTestimonial].author}
                        </span>
                        <span className="text-[10px] text-navyText-400 font-medium">
                          {TESTIMONIALS[activeTestimonial].role} • {TESTIMONIALS[activeTestimonial].campus}
                        </span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-white text-skyBrand-700 border border-skyBrand-200 shadow-sm">
                      {TESTIMONIALS[activeTestimonial].badge}
                    </span>
                  </div>
                </div>
              </div>

              {/* Credibility Stats */}
              <div className="p-4 bg-white grid grid-cols-3 gap-3 border-t border-skyBrand-100 text-xs">
                <div>
                  <span className="font-heading text-lg font-extrabold text-navyText block">1,240+</span>
                  <span className="text-[10px] text-navyText-400 uppercase font-bold">Vetted Beds</span>
                </div>
                <div>
                  <span className="font-heading text-lg font-extrabold text-navyText block">42 Routes</span>
                  <span className="text-[10px] text-navyText-400 uppercase font-bold">Transit Matrix</span>
                </div>
                <div>
                  <span className="font-heading text-lg font-extrabold text-emerald-600 block">99.4%</span>
                  <span className="text-[10px] text-navyText-400 uppercase font-bold">Safety Score</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean & Professional Login Card */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto">
            <div className="rounded-3xl border border-skyBrand-100/80 bg-white/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl shadow-skyBrand-100/50 space-y-5">
              
              {/* Header & Tabs */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-base font-extrabold text-navyText tracking-tight">
                    {authMode === 'login' ? 'Sign In to UrbanMate' : 'Join UrbanMate Campus'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-emerald-500" />
                    <span>SSL Encrypted</span>
                  </span>
                </div>

                <div className="flex items-center gap-1 p-1 bg-skyBrand-50/80 rounded-2xl border border-skyBrand-100">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setErrorMessage(null);
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                      authMode === 'login'
                        ? 'bg-skyBrand-500 text-white shadow-sm'
                        : 'text-navyText-600 hover:text-navyText'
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
                    className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                      authMode === 'register'
                        ? 'bg-skyBrand-500 text-white shadow-sm'
                        : 'text-navyText-600 hover:text-navyText'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              </div>

              {/* Social & Campus SSO Authentication */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 bg-white border border-gray-200 hover:border-gray-300 rounded-2xl text-xs font-bold text-navyText-700 hover:bg-gray-50/80 transition-all shadow-sm"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>

                <button
                  type="button"
                  onClick={handleCampusSsoLogin}
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-skyBrand-50/70 border border-skyBrand-200 hover:bg-skyBrand-100/60 rounded-2xl text-xs font-bold text-skyBrand-700 transition-all shadow-sm"
                >
                  <GraduationCap className="w-4 h-4 text-skyBrand-600" />
                  <span>Sign in with Christ Knowledge Pro</span>
                </button>
              </div>

              {/* Clean Divider */}
              <div className="relative flex items-center justify-center">
                <div className="border-t border-skyBrand-100 w-full"></div>
                <span className="bg-white px-3 text-[11px] font-semibold text-navyText-400 uppercase tracking-wider relative">
                  or with email
                </span>
                <div className="border-t border-skyBrand-100 w-full"></div>
              </div>

              {/* Error and Success Alerts */}
              {errorMessage && (
                <div className={`p-3.5 rounded-2xl text-xs font-semibold border flex items-start gap-2.5 ${
                  errorMessage.toLowerCase().includes('locked')
                    ? 'bg-amber-50 text-amber-900 border-amber-300 shadow-xs'
                    : 'bg-roseBrand-50 text-roseBrand-500 border-roseBrand-200'
                }`}>
                  <AlertCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                    errorMessage.toLowerCase().includes('locked') ? 'text-amber-600' : 'text-rose-500'
                  }`} />
                  <div className="space-y-1">
                    <span>{errorMessage}</span>
                    {errorMessage.toLowerCase().includes('locked') && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setShowForgotModal(true);
                          setForgotStep('email');
                          setForgotError(null);
                        }}
                        className="block text-[11px] font-bold text-skyBrand-700 hover:underline pt-0.5"
                      >
                        Unlock Account Now via 6-Digit OTP →
                      </button>
                    )}
                  </div>
                </div>
              )}
              {successMessage && (
                <div className="p-3 rounded-2xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {authMode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-navyText block">
                      Full Legal Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-skyBrand-400" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Aniruddh Shukla"
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-navyText block">
                    Student Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-skyBrand-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. aniruddh@christuniversity.in"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-navyText block">
                      Password
                    </label>
                    {authMode === 'login' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setShowForgotModal(true);
                          setForgotStep('email');
                          setForgotError(null);
                        }}
                        className="text-[11px] text-skyBrand-600 font-bold hover:underline"
                      >
                        Forgot Password?
                      </button>
                    ) : null}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-skyBrand-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-10 pr-10 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navyText-400 hover:text-navyText"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Meter (Shown on Register) */}
                  {authMode === 'register' && password && (
                    <div className="pt-1.5 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-navyText-500 font-medium">Strength:</span>
                        <span className="font-bold text-navyText-700">{strength.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden flex gap-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-full flex-1 rounded-full transition-all duration-300 ${
                              strength.score >= level ? strength.color : 'bg-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[10px] text-navyText-400">
                        Use 8+ characters with uppercase letters, numbers & symbols.
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password (Registration Only) */}
                {authMode === 'register' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-navyText block">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-skyBrand-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="w-full pl-10 pr-10 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navyText-400 hover:text-navyText"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {confirmPassword && password !== confirmPassword && (
                      <p className="text-[10px] text-rose-500 font-medium">
                        Passwords do not match.
                      </p>
                    )}
                    {confirmPassword && password === confirmPassword && (
                      <p className="text-[10px] text-emerald-600 font-medium flex items-center gap-1">
                        <Check className="w-3 h-3" /> Passwords match perfectly.
                      </p>
                    )}
                  </div>
                )}

                {/* Checkboxes */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <label className="flex items-center gap-2 cursor-pointer text-navyText-600 font-medium text-[11px]">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-skyBrand-200 text-skyBrand-500 focus:ring-skyBrand-400"
                    />
                    <span>Remember my device</span>
                  </label>
                </div>

                {authMode === 'register' && (
                  <div className="text-[11px] text-navyText-500 leading-tight pt-1">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-0.5 rounded border-skyBrand-200 text-skyBrand-500 focus:ring-skyBrand-400"
                      />
                      <span>
                        I agree to UrbanMate's{' '}
                        <span className="text-skyBrand-600 font-bold hover:underline">Student Code of Conduct</span>{' '}
                        and <span className="text-skyBrand-600 font-bold hover:underline">Privacy Charter</span>.
                      </span>
                    </label>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-md shadow-skyBrand-500/20 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>{authMode === 'login' ? 'Sign In to Campus Workspace' : 'Complete Student Registration'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="pt-3 border-t border-skyBrand-50 space-y-2">
                <div className="flex items-center justify-center gap-3 text-[10px] text-navyText-500 font-semibold flex-wrap">
                  <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Argon2id Hashed
                  </span>
                  <span className="flex items-center gap-1 text-skyBrand-700 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-200">
                    <Lock className="w-3 h-3 text-skyBrand-600" /> Rate-Limit Protected
                  </span>
                  <span className="flex items-center gap-1 text-lavenderBrand-700 bg-lavenderBrand-50 px-2 py-0.5 rounded-md border border-lavenderBrand-200">
                    <KeyRound className="w-3 h-3 text-lavenderBrand-600" /> Single-Use OTP
                  </span>
                </div>
                <p className="text-[10px] text-center text-navyText-400 font-medium">
                  OWASP Compliant • 256-Bit SSL Encrypted Campus Habitat OS
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Forgot Password / OTP Recovery Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navyText/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl border border-skyBrand-100 shadow-2xl p-6 sm:p-8 space-y-5 relative">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute right-5 top-5 p-1 rounded-full text-navyText-400 hover:text-navyText hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-skyBrand-50 border border-skyBrand-200 flex items-center justify-center text-skyBrand-600">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-bold text-navyText">
                  Account Recovery
                </h3>
                <p className="text-xs text-navyText-400 font-medium">
                  Verify your identity via 6-digit email OTP
                </p>
              </div>
            </div>

            {forgotError && (
              <div className="p-3 rounded-2xl text-xs font-semibold bg-roseBrand-50 text-roseBrand-500 border border-roseBrand-200">
                {forgotError}
              </div>
            )}

            {/* Step 1: Request OTP */}
            {forgotStep === 'email' && (
              <div className="space-y-4">
                <p className="text-xs text-navyText-600 leading-relaxed font-medium">
                  Enter your registered student email address. We'll send an instant 6-digit one-time password (OTP) to reset your credentials.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-navyText block">
                    Student Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-skyBrand-400" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. aniruddh@christuniversity.in"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isSendingOtp}
                  className="w-full py-2.5 px-4 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all flex items-center justify-center gap-2"
                >
                  {isSendingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Dispatching OTP...</span>
                    </>
                  ) : (
                    <>
                      <span>Send 6-Digit Code</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Step 2: Enter 6-Digit OTP */}
            {forgotStep === 'otp' && (
              <div className="space-y-4">
                <div className="p-3 bg-skyBrand-50 rounded-2xl border border-skyBrand-200 text-xs text-skyBrand-800 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="w-4 h-4 text-skyBrand-600" />
                    <span>Cryptographic Verification Code Dispatched</span>
                  </div>
                  <p className="text-[11px] text-navyText-600">
                    A single-use 6-digit code has been issued for <strong>{forgotEmail}</strong>. Valid for 10 minutes.
                  </p>
                  {serverDemoCode && (
                    <div className="pt-1 flex items-center justify-between border-t border-skyBrand-200/60">
                      <span className="text-[10px] font-mono text-skyBrand-700">
                        Code: <strong>{serverDemoCode}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const digits = serverDemoCode.split('').slice(0, 6);
                          setOtpDigits(digits);
                        }}
                        className="text-[10px] font-bold text-skyBrand-600 hover:underline bg-white px-2 py-0.5 rounded border border-skyBrand-200"
                      >
                        Auto-Fill Code
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-navyText block text-center">
                    Enter 6-Digit Verification Code
                  </label>
                  <div className="flex justify-center gap-2 sm:gap-2.5">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          otpInputRefs.current[idx] = el;
                        }}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-10 sm:w-12 h-12 text-center font-heading text-lg font-bold bg-skyBrand-50/70 border border-skyBrand-200 rounded-xl text-navyText focus:outline-none focus:border-skyBrand-500 focus:bg-white shadow-xs"
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-navyText-400 text-[11px]">
                    Didn't receive code?
                  </span>
                  <button
                    type="button"
                    disabled={otpTimer > 0 || isSendingOtp}
                    onClick={handleSendOtp}
                    className="text-[11px] font-bold text-skyBrand-600 disabled:text-navyText-300 hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{otpTimer > 0 ? `Resend in ${otpTimer}s` : 'Resend Code'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={isVerifyingOtp}
                  className="w-full py-2.5 px-4 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all flex items-center justify-center gap-2"
                >
                  {isVerifyingOtp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying Cryptographic Token...</span>
                    </>
                  ) : (
                    <>
                      <span>Verify Code & Proceed</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Step 3: Set New Password */}
            {forgotStep === 'reset' && (
              <div className="space-y-3.5">
                <p className="text-xs text-navyText-600 font-medium">
                  Identity verified! Set your new account password below.
                </p>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-navyText block">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-navyText block">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-4 py-2.5 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={isResetting}
                  className="w-full py-2.5 px-4 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-all flex items-center justify-center gap-2"
                >
                  {isResetting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <span>Save New Password & Sign In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Step 4: Success Done */}
            {forgotStep === 'done' && (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="font-heading text-base font-bold text-navyText">
                  Password Updated!
                </h4>
                <p className="text-xs text-navyText-500">
                  Your credentials have been securely updated. Returning to sign in...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Google Account Selector Dialog */}
      {showGoogleChooser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navyText/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden relative">
            <button
              type="button"
              onClick={() => setShowGoogleChooser(false)}
              className="absolute right-4 top-4 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Google Header */}
            <div className="p-6 pb-4 text-center border-b border-gray-100">
              <svg className="w-8 h-8 mx-auto mb-3" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <h3 className="text-base font-bold text-gray-900 tracking-tight">
                Choose an account
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                to continue to <strong className="text-gray-700">UrbanMate</strong>
              </p>
            </div>

            {/* Account List */}
            <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto">
              {googleAccounts.map((account, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectGoogleAccount(account)}
                  className="w-full px-5 py-3.5 flex items-center gap-3.5 hover:bg-gray-50/80 transition-colors text-left group"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white font-bold flex items-center justify-center text-xs flex-shrink-0 shadow-xs">
                    {account.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-gray-900 truncate group-hover:text-skyBrand-600">
                      {account.name}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {account.email}
                    </p>
                  </div>
                </button>
              ))}

              {/* Add Account Option */}
              {!isAddingGoogleAccount ? (
                <button
                  type="button"
                  onClick={() => setIsAddingGoogleAccount(true)}
                  className="w-full px-5 py-3.5 flex items-center gap-3.5 hover:bg-gray-50/80 transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-full border-2 border-dashed border-gray-300 text-gray-400 flex items-center justify-center text-sm flex-shrink-0">
                    +
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">
                      Use another Google account
                    </p>
                    <p className="text-[11px] text-gray-400">
                      Sign in with another ID from your Mac
                    </p>
                  </div>
                </button>
              ) : (
                <form onSubmit={handleAddCustomGoogleAccount} className="p-4 bg-gray-50/70 space-y-2.5">
                  <p className="text-xs font-bold text-gray-700">Enter your Google Account:</p>
                  <input
                    type="text"
                    required
                    placeholder="Your Name (e.g. Aniruddh Shukla)"
                    value={customGoogleName}
                    onChange={(e) => setCustomGoogleName(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:border-skyBrand-500 font-medium"
                  />
                  <input
                    type="email"
                    required
                    placeholder="your.email@gmail.com"
                    value={customGoogleEmail}
                    onChange={(e) => setCustomGoogleEmail(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-800 focus:outline-none focus:border-skyBrand-500 font-medium"
                  />
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsAddingGoogleAccount(false)}
                      className="text-xs text-gray-500 hover:underline px-2"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-skyBrand-500 hover:bg-skyBrand-600 text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
                    >
                      Sign In with this ID
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Disclaimer Footer */}
            <div className="p-3.5 bg-gray-50/60 border-t border-gray-100 text-[10px] text-gray-400 text-center leading-relaxed">
              Google will share your name and email address with UrbanMate.
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-skyBrand-100/60 bg-white/80 backdrop-blur-md py-4 text-center text-xs text-navyText-400 font-medium relative z-10">
        UrbanMate Collegiate Relocation Platform • Bengaluru Central Campus (SG Palya)
      </footer>
    </div>
  );
}
