import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { ConfirmationResult } from 'firebase/auth';
import {
  ShieldCheck,
  Smartphone,
  Mail,
  ArrowRight,
  CheckCircle2,
  User,
  KeyRound,
  RefreshCw,
} from 'lucide-react';
import { isValidEmail, isValidIndianPhone, sanitizeText } from '../lib/security';
import { isFirebaseConfigured } from '../lib/firebaseConfig';
import {
  sendOtpRequest,
  verifyOtpRequest,
  sendFirebasePhoneOtp,
  verifyFirebasePhoneOtp,
  type AuthSession,
} from '../lib/apiClient';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [authChannel, setAuthChannel] = useState<'phone' | 'email'>('email');
  const [step, setStep] = useState<'identifier' | 'otp'>('identifier');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [firebaseConfirm, setFirebaseConfirm] = useState<ConfirmationResult | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<string>('');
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

    if (sanitizeText(fullName, 60).length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!isValidEmail(email.trim())) {
      setError('Please enter a valid Gmail / Email address.');
      return;
    }

    if (authChannel === 'phone') {
      const cleanPhone = phone.trim();
      if (!isValidIndianPhone(cleanPhone)) {
        setError('Enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
        return;
      }

      setLoading(true);
      if (isFirebaseConfigured) {
        const fbRes = await sendFirebasePhoneOtp(cleanPhone, 'lm-recaptcha-container');
        setLoading(false);
        if (!fbRes.ok || !fbRes.confirmationResult) {
          const msg = fbRes.error || '';
          if (msg.includes('billing-not-enabled')) {
            setError('Firebase SMS OTP requires the Blaze billing plan. Switching to Free Email OTP or add a Test Phone Number in Firebase.');
            setAuthChannel('email');
          } else {
            setError(msg || 'Could not send Phone OTP via Firebase.');
          }
          return;
        }
        setFirebaseConfirm(fbRes.confirmationResult);
        setDeliveryMode('sms');
        setStep('otp');
        setCooldown(30);
        return;
      }

      const apiRes = await sendOtpRequest(cleanPhone, 'user');
      setLoading(false);
      if (!apiRes.ok || !apiRes.challengeToken) {
        setError(apiRes.error || 'Phone OTP could not be sent.');
        return;
      }
      setChallengeToken(apiRes.challengeToken);
      setDeliveryMode(apiRes.deliveryMode || 'sms');
      setStep('otp');
      setCooldown(30);
      return;
    }

    // Email OTP fallback channel
    setLoading(true);
    const res = await sendOtpRequest(email.trim(), 'user');
    setLoading(false);

    if (!res.ok || !res.challengeToken) {
      setError(res.error || 'Could not send Email OTP. Please try again.');
      return;
    }

    setFirebaseConfirm(null);
    setChallengeToken(res.challengeToken);
    setDeliveryMode(res.deliveryMode || 'email');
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
    if (firebaseConfirm) {
      const fbVerify = await verifyFirebasePhoneOtp({
        confirmationResult: firebaseConfirm,
        otp: otp.trim(),
        name: sanitizeText(fullName, 60),
        email: email.trim().toLowerCase(),
        role: 'user',
      });
      setLoading(false);
      if (!fbVerify.ok || !fbVerify.user) {
        setError(fbVerify.error || 'Invalid or expired Phone OTP.');
        return;
      }
      onLoginSuccess(fbVerify.user);
      navigate('/portal');
      return;
    }

    const activeIdentifier = authChannel === 'phone' ? phone.trim() : email.trim();
    const res = await verifyOtpRequest({
      identifier: activeIdentifier,
      otp: otp.trim(),
      name: sanitizeText(fullName, 60),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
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
      phone: phone.trim() || undefined,
      email: email.trim().toLowerCase(),
      token: res.token,
    };
    onLoginSuccess(session);
    navigate('/portal');
  };

  return (
    <div className="min-h-[85vh] bg-white py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div id="lm-recaptcha-container" />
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
                PHONE OTP + GMAIL VERIFIED
              </span>
            </div>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.06] text-[#141414]">
            Verify Phone OTP.{' '}
            <span className="text-[#8c8c87]">Unlock Your Case Portal.</span>
          </h1>

          <p className="text-sm text-[#6b6b66] leading-relaxed">
            Create or access your LoanMukti account using your mobile number OTP and Gmail/email. View your orders, counselor chat, OTS progress, and DPDP 2023 security controls in one place.
          </p>

          <div className="space-y-2.5 text-xs font-medium text-[#141414]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Phone OTP Verification + Email Linked</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Live Orders, Case Timeline &amp; Counselor Chat</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
              <span>Cloud Firestore Sync · DPDP 2023 Protected</span>
            </div>
          </div>
        </div>

        {/* Right User OTP Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 ink-card p-6 sm:p-10"
        >
          {step === 'identifier' && (
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-[#f2f2f0] rounded-full border-2 border-[#141414] mb-6">
              <button
                type="button"
                onClick={() => {
                  setAuthChannel('phone');
                  setError('');
                }}
                className={`py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  authChannel === 'phone'
                    ? 'bg-[#141414] text-white'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                📱 Verify via Phone OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthChannel('email');
                  setError('');
                }}
                className={`py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  authChannel === 'email'
                    ? 'bg-[#1f3dff] text-white'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                ✉️ Verify via Email OTP
              </button>
            </div>
          )}

          <div className="mb-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414]">
              {step === 'identifier'
                ? 'Create Account / Login with OTP'
                : 'Enter 6-Digit OTP'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b6b66] mt-1">
              {step === 'identifier'
                ? 'Enter your name, mobile number, and Gmail/email to verify via OTP.'
                : `Enter the 6-digit code sent to ${authChannel === 'phone' ? phone : email}.`}
            </p>
          </div>

          {step === 'identifier' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Rahul Sharma"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  Indian Mobile Number (+91) {authChannel === 'phone' && <span className="text-[#1f3dff]">(OTP sent here)</span>}
                </label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    required={authChannel === 'phone'}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  Gmail / Email Address {authChannel === 'email' && <span className="text-[#1f3dff]">(OTP sent here)</span>}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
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
                {loading
                  ? 'Sending OTP...'
                  : authChannel === 'phone'
                  ? 'Send Phone OTP'
                  : 'Send Email OTP'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-2xl bg-[#e9f8d0] border-2 border-[#141414] p-3.5 text-xs text-[#141414]">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
                  {deliveryMode === 'sms'
                    ? '6-Digit SMS OTP Sent!'
                    : '6-Digit OTP Sent via Email!'}
                </p>
                <p className="text-[#6b6b66] mt-0.5">
                  Check your {deliveryMode === 'sms' ? 'SMS messages' : 'inbox (or spam)'} for{' '}
                  <strong>{authChannel === 'phone' ? phone : email}</strong>.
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
                  ← Change details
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
