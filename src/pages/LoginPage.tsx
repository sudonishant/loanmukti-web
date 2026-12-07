import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Mail,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { isValidEmail } from '../lib/security';
import {
  sendOtpRequest,
  verifyOtpRequest,
  type AuthSession,
} from '../lib/apiClient';
import { trackEvent } from '../lib/analytics';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
}

function formatNameFromEmail(email: string): string {
  const prefix = email.split('@')[0] || 'Borrower';
  return prefix
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
    .slice(0, 60) || 'Borrower';
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState<'identifier' | 'otp'>('identifier');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid Email address to receive your OTP.');
      return;
    }

    setLoading(true);
    const res = await sendOtpRequest(cleanEmail, 'user', formatNameFromEmail(cleanEmail));
    setLoading(false);

    if (!res.ok || !res.challengeToken) {
      setError(res.error || 'Could not send Email OTP. Please try again.');
      return;
    }

    setChallengeToken(res.challengeToken);
    setStep('otp');
    setCooldown(30);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit numeric OTP.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const derivedName = formatNameFromEmail(cleanEmail);

    setLoading(true);
    const res = await verifyOtpRequest({
      identifier: cleanEmail,
      otp: otp.trim(),
      name: derivedName,
      email: cleanEmail,
      role: 'user',
      challengeToken,
    });
    setLoading(false);

    if (!res.ok || !res.user || !res.token) {
      setError(res.error || 'Invalid or expired OTP.');
      return;
    }

    const session: AuthSession = {
      ...res.user,
      email: cleanEmail,
      token: res.token,
    };
    onLoginSuccess(session);
    trackEvent('otp_verified', { method: 'email' });
    navigate('/portal');
  };

  return (
    <div className="min-h-[85vh] bg-white py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid lg:grid-cols-12 gap-8 items-center">
        {/* Left Brand Panel */}
        <div className="lg:col-span-5 tile-box p-6 sm:p-9 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="LoanMukti Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414] shadow-[0_3px_0_#141414]"
            />
            <div>
              <span className="font-display font-extrabold text-xl text-[#141414] block leading-none">
                LoanMukti
              </span>
              <span className="text-[11px] font-mono-num text-[#1f3dff] font-bold">
                EMAIL OTP VERIFICATION
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.06] text-[#141414]">
            Sign In With Email OTP.{' '}
            <span className="text-[#8c8c87]">Open Your Portal.</span>
          </h1>

          <p className="text-sm text-[#6b6b66] leading-relaxed">
            Sign up or log in instantly using just your email address. We send a 6-digit verification code directly to your inbox.
          </p>

          <div className="space-y-2.5 text-xs font-medium text-[#141414]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>1-Step Email &amp; 6-Digit OTP Sign In</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Live Case Timeline &amp; Advisor Chat</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Private Encrypted Portal · DPDP 2023 Protected</span>
            </div>
          </div>
        </div>

        {/* Right User Email + OTP Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 ink-card p-6 sm:p-10"
        >
          <div className="mb-6">
            <span className="inline-block text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414] mb-2">
              EMAIL OTP LOGIN
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414]">
              {step === 'identifier'
                ? 'Sign Up / Sign In With Email'
                : 'Enter 6-Digit Email OTP'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b6b66] mt-1">
              {step === 'identifier'
                ? 'Enter your email address below. We will send a 6-digit OTP to verify your account.'
                : `Enter the 6-digit code sent to ${email}.`}
            </p>
          </div>

          {step === 'identifier' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#e5484d] bg-[#ffd0e1]/60 border border-[#e5484d]/30 px-3.5 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-3d-blue w-full h-12 text-sm cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Sending OTP to Email...' : 'Send 6-Digit Email OTP'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-2xl bg-[#e9f8d0] border-2 border-[#141414] p-3.5 text-xs text-[#141414]">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
                  6-Digit OTP Sent to Your Email!
                </p>
                <p className="text-[#6b6b66] mt-0.5">
                  Check your inbox for <strong>{email}</strong>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  6-Digit Verification Code
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#1f3dff] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#141414] bg-white font-mono-num text-lg tracking-[0.3em] font-bold outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#e5484d] bg-[#ffd0e1]/60 border border-[#e5484d]/30 px-3.5 py-2.5 rounded-xl">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-3d-blue w-full h-12 text-sm cursor-pointer disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Open My Portal'}
                <ShieldCheck className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('identifier');
                    setOtp('');
                    setError('');
                  }}
                  className="font-semibold text-[#6b6b66] hover:text-[#141414] cursor-pointer"
                >
                  ← Change email
                </button>
                <button
                  type="button"
                  disabled={cooldown > 0}
                  onClick={handleSendOtp}
                  className="inline-flex items-center gap-1 font-bold text-[#1f3dff] disabled:text-[#8c8c87] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};
