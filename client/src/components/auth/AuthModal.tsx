'use client';

import React, { useState } from 'react';
import { api } from '../../lib/api';
import { X, Lock, Mail, User, Shield, AlertCircle, CheckCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [role, setRole] = useState<'student' | 'owner'>('student');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setLoading(true);

    try {
      if (isRegister) {
        const response = await api.auth.register({
          email,
          password,
          fullName,
        });
        if (response.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', response.tokens.accessToken);
          localStorage.setItem('urbanmate_user', JSON.stringify(response.user));
          window.dispatchEvent(new Event('auth-changed'));
          onSuccess();
          onClose();
        }
      } else {
        const response = await api.auth.login({
          email,
          password,
        });
        if (response.tokens?.accessToken) {
          localStorage.setItem('urbanmate_token', response.tokens.accessToken);
          localStorage.setItem('urbanmate_user', JSON.stringify(response.user));
          window.dispatchEvent(new Event('auth-changed'));
          onSuccess();
          onClose();
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-[#FBF9F5] border border-[#E9E3D5] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="px-6 pt-6 pb-4 bg-white border-b border-[#E9E3D5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#0D4744] flex items-center justify-center text-white font-extrabold text-sm">
              UM
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#1A1A1A]">
                {isRegister ? 'Join UrbanMate' : 'Welcome Back'}
              </h3>
              <p className="text-[11px] text-stone-500">
                {isRegister ? 'Your verified buddy in every new college city' : 'Log in to access saved PGs and AI Buddy history'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-[#E9E3D5] bg-stone-100">
          <button
            type="button"
            onClick={() => {
              setIsRegister(false);
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-xs font-bold transition-all ${
              !isRegister
                ? 'bg-[#FBF9F5] text-[#0D4744] border-b-2 border-[#0D4744]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Student Login
          </button>
          <button
            type="button"
            onClick={() => {
              setIsRegister(true);
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-xs font-bold transition-all ${
              isRegister
                ? 'bg-[#FBF9F5] text-[#0D4744] border-b-2 border-[#0D4744]'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Create Free Account
          </button>
        </div>

        {/* Error banner */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Aryan Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
              <input
                type="email"
                required
                placeholder="name@college.edu or gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70"
          >
            {loading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isRegister ? (
              'Create Account'
            ) : (
              'Log In Securely'
            )}
          </button>

          <p className="text-[11px] text-stone-500 text-center mt-3">
            By signing in, you agree to the UrbanMate Student Safety & Fair Housing Guidelines.
          </p>
        </form>
      </div>
    </div>
  );
}
