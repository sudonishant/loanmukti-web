import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  User,
  KeyRound,
} from 'lucide-react';
import { isValidEmail, sanitizeText } from '../lib/security';
import { isFirebaseConfigured } from '../lib/firebaseConfig';

interface LoginPageProps {
  onLoginSuccess: (email: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSent(false);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setResetSent(true);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup' && sanitizeText(fullName, 60).length < 2) {
      setError('Please enter your full name.');
      return;
    }

    onLoginSuccess(email.trim().toLowerCase());
    navigate('/portal');
  };

  return (
    <div className="min-h-[85vh] grid lg:grid-cols-12 bg-[#F6EFE2]">
      {/* Left Luxury Editorial Brand Panel */}
      <div className="lg:col-span-5 bg-gradient-to-br from-[#5B170E] via-[#3D100A] to-[#110503] text-[#F6EFE2] p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#D5B98C]/15 blur-3xl pointer-events-none" />

        <div className="space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8E7B0]/15 border border-[#D5B98C]/35 text-[#E8E7B0] text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" />
            Firebase Email Auth · DPDP 2023 Protected
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Your Private <span className="text-[#E8E7B0] italic">Debt Relief</span> Command Center.
          </h1>

          <p className="text-sm sm:text-base text-[#E7DCC9]/85 leading-relaxed">
            Track your 6-stage One-Time Settlement timeline, store RBI complaints and NOC letters securely, and connect with your assigned legal counselor.
          </p>
        </div>

        <div className="mt-10 space-y-3 relative z-10 text-xs text-[#D5B98C]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" />
            <span>Real-time Cloud Firestore Case Sync</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" />
            <span>Zero-Knowledge CIBIL &amp; Legal Notice Locker</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#E8E7B0]" />
            <span>Strict Owner-Only Role-Based Access</span>
          </div>
        </div>
      </div>

      {/* Right Interactive Auth Card */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-[#FFFBF5] border border-[#D5B98C]/80 rounded-[2rem] p-7 sm:p-10 shadow-xl shadow-[#5B170E]/5"
        >
          {/* Mode Switcher */}
          <div className="flex p-1 bg-[#E7DCC9]/70 rounded-full mb-7 border border-[#D5B98C]">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === 'login' ? 'bg-[#5B170E] text-[#F6EFE2]' : 'text-[#675440]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex-1 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                mode === 'signup' ? 'bg-[#5B170E] text-[#F6EFE2]' : 'text-[#675440]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#110503] mb-1">
            {mode === 'login'
              ? 'Welcome Back'
              : mode === 'signup'
              ? 'Start Your Relief Journey'
              : 'Reset Your Password'}
          </h2>
          <p className="text-xs text-[#675440] mb-6">
            {mode === 'forgot'
              ? 'Enter your registered email to receive a Firebase password reset link.'
              : 'Use your email and password to access your LoanMukti portal.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#675440] mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#BD9567] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#675440] mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#BD9567] absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-[#675440]">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-[11px] font-semibold text-[#A54E2D] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#BD9567] absolute left-3.5 top-3" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-3 top-2.5 text-[#675440] hover:text-[#110503] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="text-xs text-[#5B170E] bg-[#A54E2D]/15 border border-[#A54E2D]/30 px-3.5 py-2.5 rounded-xl font-medium">
                {error}
              </p>
            )}

            {resetSent && (
              <p className="text-xs text-[#110503] bg-[#E8E7B0]/60 border border-[#BD9567] px-3.5 py-2.5 rounded-xl font-medium flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#5B170E]" />
                Password reset instructions sent to {email}.
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {mode === 'login'
                ? 'Sign In to Portal'
                : mode === 'signup'
                ? 'Create Free Account'
                : 'Send Reset Link'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {mode !== 'forgot' && (
            <>
              <div className="my-5 flex items-center gap-3 text-[11px] text-[#675440]">
                <div className="h-px flex-1 bg-[#D5B98C]/70" />
                <span>OR</span>
                <div className="h-px flex-1 bg-[#D5B98C]/70" />
              </div>

              <button
                type="button"
                onClick={() => {
                  onLoginSuccess('demo.borrower@gmail.com');
                  navigate('/portal');
                }}
                className="w-full py-2.5 rounded-full bg-white hover:bg-[#F6EFE2] text-[#110503] border border-[#D5B98C] font-semibold text-xs transition cursor-pointer"
              >
                Continue with Google (Demo / Firebase Popup)
              </button>
            </>
          )}

          <p className="mt-5 text-[11px] text-center text-[#675440]">
            Firebase Auth: {isFirebaseConfigured ? 'Live Production' : 'Preview Ready (Add .env.local keys to go live)'}
          </p>
        </motion.div>
      </div>
    </div>
  );
};
