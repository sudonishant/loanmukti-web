import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Smartphone,
  ArrowRight,
  CheckCircle2,
  User,
  KeyRound,
  Lock,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { isValidEmail, isValidIndianPhone, sanitizeText } from '../lib/security';
import { sendOtpRequest, verifyOtpRequest, type AuthSession } from '../lib/apiClient';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
  defaultRole?: 'user' | 'admin';
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess, defaultRole = 'user' }) => {
  const navigate = useNavigate();
  const [role, setRole] = useState<'user' | 'admin'>(defaultRole);
  const [step, setStep] = useState<'identifier' | 'otp'>('identifier');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [previewOtp, setPreviewOtp] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    setRole(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = identifier.trim();

    if (!isValidEmail(clean) && !isValidIndianPhone(clean)) {
      setError('Enter a valid 10-digit Indian mobile number (+91) or email address.');
      return;
    }

    setLoading(true);
    const res = await sendOtpRequest(clean, role);
    setLoading(false);

    if (!res.ok || !res.challengeToken) {
      setError(res.error || 'Could not send OTP. Please try again.');
      return;
    }

    setChallengeToken(res.challengeToken);
    setPreviewOtp(res.previewOtp || null);
    setDeliveryMode(res.deliveryMode || '');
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

    setLoading(true);
    const res = await verifyOtpRequest({
      identifier: identifier.trim(),
      otp: otp.trim(),
      name: sanitizeText(fullName, 60),
      role,
      challengeToken,
    });
    setLoading(false);

    if (!res.ok || !res.user || !res.token) {
      setError(res.error || 'Invalid or expired OTP.');
      return;
    }

    const session: AuthSession = {
      ...res.user,
      token: res.token,
    };
    onLoginSuccess(session);
    navigate(session.role === 'admin' ? '/admin' : '/portal');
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
                OTP-VERIFIED PORTAL
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.06] text-[#141414]">
            Secure OTP Access.{' '}
            <span className="text-[#8c8c87]">Zero Password Friction.</span>
          </h1>

          <p className="text-sm text-[#6b6b66] leading-relaxed">
            Sign in with your Indian mobile number or email OTP to track your 6-stage One-Time Settlement timeline, OTS savings vault, or open the Admin CRM.
          </p>

          <div className="space-y-2.5 text-xs font-medium text-[#141414]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>HMAC-SHA256 Signed 6-Digit OTP Verification</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Role-Separated User Portal &amp; Admin CRM</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>DPDP Act 2023 Compliant Data Handling</span>
            </div>
          </div>
        </div>

        {/* Right OTP Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 ink-card p-6 sm:p-10"
        >
          {/* Role Tabs: User vs Admin */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#f2f2f0] rounded-full border-2 border-[#141414] mb-7">
            <button
              type="button"
              onClick={() => {
                setRole('user');
                setStep('identifier');
                setError('');
                setPreviewOtp(null);
              }}
              className={`py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                role === 'user'
                  ? 'bg-[#141414] text-white'
                  : 'text-[#6b6b66] hover:text-[#141414]'
              }`}
            >
              <User className="w-3.5 h-3.5" /> User OTP Login
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('admin');
                setStep('identifier');
                setError('');
                setPreviewOtp(null);
              }}
              className={`py-2.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                role === 'admin'
                  ? 'bg-[#1f3dff] text-white'
                  : 'text-[#6b6b66] hover:text-[#141414]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" /> Admin OTP Login
            </button>
          </div>

          <div className="mb-6">
            <span className="inline-block text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414] mb-2">
              {role === 'admin' ? 'ADMIN CRM ACCESS' : 'BORROWER PORTAL'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414]">
              {step === 'identifier'
                ? role === 'admin'
                  ? 'Admin Verification'
                  : 'Login / Sign Up with OTP'
                : 'Enter 6-Digit OTP'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b6b66] mt-1">
              {step === 'identifier'
                ? 'Enter your mobile number (+91) or email to receive a one-time code.'
                : `We generated a 6-digit verification code for ${identifier}.`}
            </p>
          </div>

          {step === 'identifier' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {role === 'user' && (
                <div>
                  <label className="block text-xs font-bold text-[#141414] mb-1.5">
                    Your Name (Optional for existing users)
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Rahul Sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  {role === 'admin' ? 'Admin Email or Mobile' : 'Mobile Number (+91) or Email'}
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={role === 'admin' ? 'admin@loanmukti.in' : '9876543210 or you@gmail.com'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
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
                {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {deliveryMode === 'email' && !previewOtp && (
                <div className="rounded-2xl bg-[#e9f8d0] border-2 border-[#141414] p-3.5 text-xs text-[#141414]">
                  <p className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#1aa451]" /> 6-Digit OTP Sent via Email!
                  </p>
                  <p className="text-[#6b6b66] mt-0.5">
                    Check your inbox (and spam folder) for <strong>{identifier}</strong>.
                  </p>
                </div>
              )}

              {previewOtp && (
                <div className="rounded-2xl bg-[#eef1ff] border-2 border-[#1f3dff] p-3.5 flex items-center justify-between gap-3">
                  <div className="text-xs">
                    <p className="font-bold text-[#1f3dff] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Instant OTP Preview
                    </p>
                    <p className="text-[#6b6b66] mt-0.5">
                      Use this code (add Resend/Twilio keys in Vercel for live SMS/Email):
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOtp(previewOtp)}
                    className="font-mono-num text-base font-extrabold px-3.5 py-1.5 rounded-xl bg-white border-2 border-[#141414] text-[#141414] hover:bg-[#AADF37] transition cursor-pointer shrink-0"
                  >
                    {previewOtp}
                  </button>
                </div>
              )}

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
                {loading
                  ? 'Verifying...'
                  : role === 'admin'
                  ? 'Verify & Open Admin Portal'
                  : 'Verify & Enter Portal'}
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
                  ← Change phone / email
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
