import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Mail,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  User,
  Smartphone,
  MapPin,
  Wallet,
  Sparkles,
  UserPlus,
  LogIn,
  AlertTriangle,
} from 'lucide-react';
import { isValidEmail, isValidIndianPhone, sanitizeText } from '../lib/security';
import {
  sendOtpRequest,
  verifyOtpRequest,
  createCaseRequest,
  type AuthSession,
} from '../lib/apiClient';
import { trackEvent } from '../lib/analytics';

interface LoginPageProps {
  onLoginSuccess: (session: AuthSession) => void;
  activeSession?: AuthSession | null;
  activeAdminSession?: AuthSession | null;
  onLogout?: () => void;
}

function formatNameFromEmail(email: string): string {
  const prefix = email.split('@')[0] || 'Borrower';
  return (
    prefix
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim()
      .slice(0, 60) || 'Borrower'
  );
}

const LOAN_TYPE_OPTIONS = [
  'Credit Cards & Personal Loan',
  'Credit Cards Only',
  'Personal Loan Only',
  'Instant Loan Apps / NBFC',
  'Multiple Unsecured Loans',
];

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  activeSession,
  activeAdminSession,
  onLogout,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTimerRef = useRef<number | null>(null);
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(initialMode);
  const [step, setStep] = useState<'form' | 'otp'>('form');

  // Shared
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [knownName, setKnownName] = useState('');

  // New User Sign Up fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [approxDebt, setApproxDebt] = useState(500000);
  const [loanTypes, setLoanTypes] = useState(LOAN_TYPE_OPTIONS[0]);
  const [harassmentActive, setHarassmentActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [warningNotice, setWarningNotice] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const modeParam = searchParams.get('mode');
    if (modeParam === 'signup' || modeParam === 'signin') {
      setAuthMode(modeParam);
      setStep('form');
      setOtp('');
      setError('');
    }
  }, [searchParams]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const switchMode = (mode: 'signin' | 'signup') => {
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = null;
    }
    setAuthMode(mode);
    setStep('form');
    setOtp('');
    setError('');
    setWarningNotice('');
    navigate(`/login?mode=${mode}`, { replace: true });
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setWarningNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Please enter a valid Email address to receive your OTP.');
      return;
    }

    if (authMode === 'signup') {
      const cleanName = sanitizeText(fullName, 60);
      if (cleanName.length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!isValidIndianPhone(phone.trim())) {
        setError('Enter a valid 10-digit Indian mobile number (e.g. 9876543210).');
        return;
      }
      if (!city.trim()) {
        setError('Please enter your city.');
        return;
      }
    }

    const displayName =
      authMode === 'signup'
        ? sanitizeText(fullName, 60)
        : formatNameFromEmail(cleanEmail);

    setLoading(true);
    const res = await sendOtpRequest(cleanEmail, 'user', displayName, {
      mode: authMode,
      phone: authMode === 'signup' ? phone.trim() : undefined,
    });
    setLoading(false);

    if (res.code === 'ACCOUNT_EXISTS' || (authMode === 'signup' && res.accountExists && !res.ok)) {
      const targetEmail = res.existingEmail || cleanEmail;
      setWarningNotice(
        `Existing user detected${res.knownName ? ` (${res.knownName})` : ''}! This account is already registered — please log in instead. Redirecting to the Login page...`
      );
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        setEmail(targetEmail);
        setAuthMode('signin');
        setStep('form');
        setOtp('');
        setError('');
        setWarningNotice(
          'Your account already exists! Click "Send 6-Digit Sign In OTP" below to log in.'
        );
        navigate('/login?mode=signin', { replace: true });
      }, 1500);
      return;
    }

    if (res.code === 'ACCOUNT_NOT_FOUND') {
      setWarningNotice(
        `No existing account found for ${cleanEmail}. Redirecting to New User Sign Up...`
      );
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
      redirectTimerRef.current = window.setTimeout(() => {
        setAuthMode('signup');
        setStep('form');
        setOtp('');
        setError('');
        setWarningNotice('New to Debt Relief Counsel? Complete the registration form below to get started.');
        navigate('/login?mode=signup', { replace: true });
      }, 1500);
      return;
    }

    if (!res.ok || !res.challengeToken) {
      setError(res.error || 'Could not send Email OTP. Please try again.');
      return;
    }

    setKnownName(res.knownName || '');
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
    const isSignup = authMode === 'signup';
    const cleanName = isSignup ? sanitizeText(fullName, 60) : undefined;
    const cleanPhone = isSignup ? phone.trim() : undefined;
    const cleanCity = isSignup ? sanitizeText(city, 40) : undefined;

    setLoading(true);
    const res = await verifyOtpRequest({
      identifier: cleanEmail,
      otp: otp.trim(),
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      city: cleanCity,
      approxDebt: isSignup ? approxDebt : undefined,
      loanTypes: isSignup ? loanTypes : undefined,
      harassmentActive: isSignup ? harassmentActive : undefined,
      role: 'user',
      challengeToken,
    });

    if (!res.ok || !res.user || !res.token) {
      setLoading(false);
      setError(res.error || 'Invalid or expired OTP.');
      return;
    }

    // For New User Sign Up, auto-enroll their initial profile case so Portal & Admin CRM reflect full details immediately
    if (isSignup) {
      await createCaseRequest({
        borrowerName: res.user.name,
        contact: cleanPhone || cleanEmail,
        email: cleanEmail,
        phone: cleanPhone,
        city: cleanCity || 'India',
        debtAmount: Math.max(50000, approxDebt),
        missedEmis: harassmentActive ? 2 : 1,
        loanTypes,
        harassmentNotes: harassmentActive
          ? 'Receiving active recovery calls/messages. Legal Shield requested at sign-up.'
          : 'Preventive debt restructuring & OTS planning requested at sign-up.',
        counselorNote: 'New account & intake profile registered during Sign Up.',
      });
    }

    setLoading(false);

    const session: AuthSession = {
      ...res.user,
      email: res.user.email || cleanEmail,
      phone: res.user.phone || cleanPhone,
      city: res.user.city || cleanCity,
      approxDebt: res.user.approxDebt ?? (isSignup ? approxDebt : undefined),
      loanTypes: res.user.loanTypes || (isSignup ? loanTypes : undefined),
      harassmentActive: res.user.harassmentActive ?? (isSignup ? harassmentActive : undefined),
      token: res.token,
      provider: 'otp-api',
    };

    onLoginSuccess(session);
    trackEvent('otp_verified', { method: 'email', mode: authMode });
    navigate('/portal');
  };

  return (
    <div className="min-h-[85vh] bg-white py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
        {/* Left Executive Brand Showcase */}
        <div className="lg:col-span-5 tile-box p-6 sm:p-9 space-y-6 border-2 border-[#141414]">
          <div className="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Debt Relief Counsel Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414] shadow-[0_3px_0_#141414]"
            />
            <div>
              <span className="font-display font-extrabold text-xl text-[#141414] block leading-none">
                Debt Relief Counsel
              </span>
              <span className="text-[11px] font-mono-num text-[#1f3dff] font-bold">
                CLIENT RESOLUTION PORTAL
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414] text-[11px] font-mono-num font-bold text-[#141414]">
            <Sparkles className="w-3.5 h-3.5" />
            {authMode === 'signup' ? 'NEW BORROWER ONBOARDING' : 'EXISTING CLIENT ACCESS'}
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.06] text-[#141414]">
            {authMode === 'signup' ? (
              <>
                Activate Your Legal Shield.{' '}
                <span className="text-[#8c8c87]">Settle With Dignity.</span>
              </>
            ) : (
              <>
                Welcome Back.{' '}
                <span className="text-[#8c8c87]">Track Your Case &amp; Chat Live.</span>
              </>
            )}
          </h1>

          <p className="text-sm text-[#6b6b66] leading-relaxed">
            {authMode === 'signup'
              ? 'Register with your name, mobile number, email, and loan profile. Your account & Legal Shield intake are created automatically after 6-digit Email OTP verification.'
              : 'Already registered? Enter your email address to receive an instant 6-digit OTP and open your private dashboard.'}
          </p>

          <div className="space-y-3 pt-2 border-t border-[#e8e8e4] text-xs font-medium text-[#141414]">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
              <span>Real-time Case Timeline &amp; OTS Savings Tracker</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
              <span>Direct 2-Way Chat with Legal Advisors</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
              <span>Downloadable Confirmation Receipt &amp; Document Vault</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
              <span>Private Encrypted Portal · DPDP 2023 Compliant</span>
            </div>
          </div>
        </div>

        {/* Right Dual-Mode Auth Card (Sign In / New User Sign Up) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-7 ink-card p-6 sm:p-10 space-y-6"
        >
          {activeSession && (
            <div className="rounded-2xl border-2 border-[#141414] bg-[#e9f8d0] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#141414]">
                You are already logged in as <strong>{activeSession.name}</strong>.
              </span>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/portal"
                  className="font-mono-num font-bold underline text-[#1f3dff]"
                >
                  Open Portal →
                </Link>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="font-mono-num font-bold underline text-[#e5484d] cursor-pointer"
                  >
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          )}

          {activeAdminSession && (
            <div className="rounded-2xl border-2 border-[#141414] bg-[#fff4d6] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#141414]">
                Admin session is active — borrower login will automatically sign out Admin.
              </span>
              <Link
                to="/admin"
                className="font-mono-num font-bold underline text-[#1f3dff] shrink-0"
              >
                Return to Admin Panel →
              </Link>
            </div>
          )}

          {/* Premium Segmented Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#f2f2f0] border-2 border-[#141414]">
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-[#141414] text-white shadow-sm'
                  : 'text-[#6b6b66] hover:text-[#141414]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Sign In (Existing)
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-[#1f3dff] text-white shadow-sm'
                  : 'text-[#6b6b66] hover:text-[#141414]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              New User · Sign Up
            </button>
          </div>

          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414]">
              {step === 'otp'
                ? 'Verify 6-Digit Email OTP'
                : authMode === 'signin'
                ? 'Sign In With Email'
                : 'Create Your Borrower Account'}
            </h2>
            <p className="text-xs sm:text-sm text-[#6b6b66] mt-1">
              {step === 'otp'
                ? `We sent a 6-digit verification code to ${email.trim()}.`
                : authMode === 'signin'
                ? 'Enter your registered email address — your saved profile and cases load automatically.'
                : 'Fill in your contact and loan overview below, then verify with your Email OTP.'}
            </p>
          </div>

          {step === 'form' ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              {authMode === 'signup' && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#141414] mb-1.5">
                      Full Name *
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
                      Mobile Number (+91) *
                    </label>
                    <div className="relative">
                      <Smartphone className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#141414] mb-1.5">
                  Email Address * <span className="text-[#1f3dff]">(6-digit OTP sent here)</span>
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

              {authMode === 'signup' && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#141414] mb-1.5">
                        City *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#6b6b66] absolute left-3.5 top-3" />
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Mumbai, Delhi, Patna..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#141414] mb-1.5">
                        Primary Loan Type
                      </label>
                      <select
                        value={loanTypes}
                        onChange={(e) => setLoanTypes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] bg-[#fafaf9] text-sm outline-none"
                      >
                        {LOAN_TYPE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#fafaf9] border-2 border-[#e8e8e4] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-[#141414] flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-[#1f3dff]" />
                        Approx. Total Unsecured Debt
                      </label>
                      <span className="font-mono-num text-sm font-extrabold text-[#1f3dff]">
                        ₹{approxDebt.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={100000}
                      max={4000000}
                      step={50000}
                      value={approxDebt}
                      onChange={(e) => setApproxDebt(Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        { label: '₹2L', val: 200000 },
                        { label: '₹5L', val: 500000 },
                        { label: '₹10L', val: 1000000 },
                        { label: '₹20L', val: 2000000 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => setApproxDebt(preset.val)}
                          className={`px-3 py-1 rounded-full text-[11px] font-mono-num font-bold border transition cursor-pointer ${
                            approxDebt === preset.val
                              ? 'bg-[#141414] text-white border-[#141414]'
                              : 'bg-white text-[#141414] border-[#e8e8e4]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#e8e8e4] p-3.5 bg-white">
                    <span className="text-xs font-bold text-[#141414]">
                      Receiving recovery calls or threats?
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setHarassmentActive(true)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                          harassmentActive
                            ? 'bg-[#ffd0e1] border-[#141414] text-[#141414]'
                            : 'bg-[#f5f5f3] border-transparent text-[#6b6b66]'
                        }`}
                      >
                        Yes, Need Shield
                      </button>
                      <button
                        type="button"
                        onClick={() => setHarassmentActive(false)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                          !harassmentActive
                            ? 'bg-[#AADF37] border-[#141414] text-[#141414]'
                            : 'bg-[#f5f5f3] border-transparent text-[#6b6b66]'
                        }`}
                      >
                        No, Only OTS
                      </button>
                    </div>
                  </div>
                </>
              )}

              {warningNotice && (
                <div className="text-xs font-semibold text-[#7c2d12] bg-[#fff4d6] border-2 border-[#f59e0b] px-3.5 py-3 rounded-xl flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" />
                  <span>{warningNotice}</span>
                </div>
              )}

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
                  ? 'Sending OTP to Email...'
                  : authMode === 'signup'
                  ? 'Create Account & Send Email OTP'
                  : 'Send 6-Digit Sign In OTP'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-xs text-[#6b6b66] pt-1">
                {authMode === 'signin' ? (
                  <>
                    New user?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signup')}
                      className="font-bold text-[#1f3dff] underline cursor-pointer"
                    >
                      Register your profile here
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('signin')}
                      className="font-bold text-[#1f3dff] underline cursor-pointer"
                    >
                      Sign In with Email OTP
                    </button>
                  </>
                )}
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-2xl bg-[#e9f8d0] border-2 border-[#141414] p-4 text-xs text-[#141414] space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#1aa451]" />
                  {knownName
                    ? `Welcome back, ${knownName}! 6-Digit OTP sent.`
                    : '6-Digit Verification Code Sent to Your Email!'}
                </p>
                <p className="text-[#6b6b66]">
                  Check inbox for <strong>{email.trim()}</strong>
                  {authMode === 'signup' && phone ? ` · Mobile: ${phone}` : ''}.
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
                    placeholder="000000"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-[#141414] bg-white font-mono-num text-xl tracking-[0.35em] font-bold outline-none"
                  />
                </div>
              </div>

              {warningNotice && (
                <div className="text-xs font-semibold text-[#7c2d12] bg-[#fff4d6] border-2 border-[#f59e0b] px-3.5 py-3 rounded-xl flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#d97706] shrink-0 mt-0.5" />
                  <span>{warningNotice}</span>
                </div>
              )}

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
                  ? 'Activating Portal...'
                  : authMode === 'signup'
                  ? 'Verify & Activate Account'
                  : 'Verify & Open My Portal'}
                <ShieldCheck className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setOtp('');
                    setError('');
                  }}
                  className="font-semibold text-[#6b6b66] hover:text-[#141414] cursor-pointer"
                >
                  ← Edit details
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
