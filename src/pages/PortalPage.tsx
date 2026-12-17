import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileText,
  ShieldCheck,
  LogOut,
  Lock,
  PlusCircle,
  ArrowRight,
  User,
  MapPin,
  Wallet,
  MessageSquare,
  Package,
  Send,
  Shield,
  Edit3,
  Save,
  RefreshCw,
  Download,
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  updateCaseRequest,
  fetchCaseMessages,
  sendCaseMessage,
  type DebtCase,
  type CaseMessage,
} from '../lib/apiClient';
import type { AuthSession } from '../lib/session';
import { trackEvent } from '../lib/analytics';

interface PortalPageProps {
  session: AuthSession | null;
  adminSession?: AuthSession | null;
  onLogout: () => void;
  onAdminLogout?: () => void;
}

const STAGE_LABELS = [
  'Case Registered',
  'Documents & CIBIL Audited',
  'Anti-Harassment Shield Active',
  'Bank OTS Negotiation (In Progress)',
  'OTS Settlement Letter Issued',
  'Official NOC & Case Closed',
];

const PROFESSION_OPTIONS = [
  'Private Company Employee',
  'Government Employee',
  'Small Business',
  'Business with more than 10 employees',
] as const;

export const PortalPage: React.FC<PortalPageProps> = ({
  session,
  adminSession,
  onLogout,
  onAdminLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'chat' | 'security'>('overview');
  const [cases, setCases] = useState<DebtCase[]>([]);
  const [selectedCase, setSelectedCase] = useState<DebtCase | null>(null);
  const [messages, setMessages] = useState<CaseMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);
  const [borrowerName, setBorrowerName] = useState(session?.name || '');
  const [contactPhone, setContactPhone] = useState(session?.phone || '');
  const [alternatePhone, setAlternatePhone] = useState('');
  const [emailId, setEmailId] = useState(session?.email || (session?.identifier?.includes('@') ? session.identifier : ''));
  const [city, setCity] = useState(session?.city || '');
  const [profession, setProfession] = useState<string>(PROFESSION_OPTIONS[0]);
  const [recoveryHarassment, setRecoveryHarassment] = useState<'Yes' | 'No'>(
    session?.harassmentActive ? 'Yes' : 'No'
  );
  const [debtAmount, setDebtAmount] = useState(session?.approxDebt || 650000);
  const [missedEmis, setMissedEmis] = useState(session?.harassmentActive ? 2 : 1);
  const [loanTypes, setLoanTypes] = useState(session?.loanTypes || 'Credit Cards & Personal Loan');
  const [monthlyIncome, setMonthlyIncome] = useState(45000);
  const [cibilScore, setCibilScore] = useState(640);
  const [hardshipReason, setHardshipReason] = useState('');
  const [queries, setQueries] = useState('');
  const [saving, setSaving] = useState(false);
  const [receiptCase, setReceiptCase] = useState<DebtCase | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);
  const [userDraft, setUserDraft] = useState<Partial<DebtCase>>({});
  const [savingDetails, setSavingDetails] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    fetchCases(session.identifier, session.uid).then((list) => {
      setCases(list);
      if (list.length > 0) {
        setSelectedCase(list[0]);
        setShowEnroll(false);
      } else {
        setSelectedCase(null);
        setShowEnroll(true);
      }
      setLoading(false);
    });
  }, [session]);

  const activeChatId =
    selectedCase?.id ||
    (session ? `USER-${session.identifier.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 24)}` : '');

  useEffect(() => {
    if (!activeChatId) return;
    fetchCaseMessages(activeChatId).then(setMessages);
    if (activeTab !== 'chat') return;
    const poll = window.setInterval(() => {
      fetchCaseMessages(activeChatId).then(setMessages);
    }, 5_000);
    return () => window.clearInterval(poll);
  }, [activeChatId, activeTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeTab]);

  const handleEnrollCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSaving(true);
    const cleanPhone = contactPhone.trim() || session.phone || session.identifier;
    const cleanEmail = emailId.trim().toLowerCase() || session.email;
    const res = await createCaseRequest({
      ownerUid: session.uid,
      borrowerName: borrowerName.trim() || session.name,
      contact: cleanPhone,
      email: cleanEmail,
      phone: cleanPhone,
      alternatePhone: alternatePhone.trim() || undefined,
      city: city.trim() || 'India',
      profession,
      recoveryHarassment,
      queries: queries.trim() || undefined,
      debtAmount,
      missedEmis,
      loanTypes,
      monthlyIncome,
      cibilScore,
      hardshipReason: hardshipReason.trim() || undefined,
    });
    setSaving(false);
    if (res.ok && res.caseItem) {
      trackEvent('case_enrolled', { debt_amount: debtAmount });
      setCases((prev) => [res.caseItem!, ...prev]);
      setSelectedCase(res.caseItem);
      setReceiptCase(res.caseItem);
      setShowEnroll(false);
    }
  };

  const startUserEdit = () => {
    if (!selectedCase) return;
    setUserDraft({
      borrowerName: selectedCase.borrowerName,
      phone: selectedCase.phone || selectedCase.contact,
      alternatePhone: selectedCase.alternatePhone || '',
      email: selectedCase.email || '',
      city: selectedCase.city,
      profession: selectedCase.profession || PROFESSION_OPTIONS[0],
      recoveryHarassment: selectedCase.recoveryHarassment || 'No',
      debtAmount: selectedCase.debtAmount,
      missedEmis: selectedCase.missedEmis,
      loanTypes: selectedCase.loanTypes,
      monthlyIncome: selectedCase.monthlyIncome ?? 0,
      cibilScore: selectedCase.cibilScore ?? 640,
      hardshipReason: selectedCase.hardshipReason || '',
      queries: selectedCase.queries || '',
    });
    setEditingDetails(true);
  };

  const handleSaveUserDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    setSavingDetails(true);
    const res = await updateCaseRequest(
      {
        id: selectedCase.id,
        ...userDraft,
      },
      'user'
    );
    setSavingDetails(false);
    if (res.ok && res.caseItem) {
      setCases((prev) => prev.map((c) => (c.id === selectedCase.id ? res.caseItem! : c)));
      setSelectedCase(res.caseItem);
      setEditingDetails(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !activeChatId || !chatInput.trim()) return;
    const text = chatInput.trim();
    setChatInput('');
    const sent = await sendCaseMessage(activeChatId, session.name, text, 'user');
    setMessages((prev) => [...prev, sent]);
  };

  if (!session) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white px-4 py-16">
        <div className="max-w-md w-full text-center ink-card p-8 sm:p-10 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#eef1ff] border-2 border-[#141414] flex items-center justify-center mx-auto text-[#1f3dff]">
            <Lock className="w-6 h-6" />
          </div>
          {adminSession ? (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#141414]">
                Admin Session Active
              </h1>
              <p className="text-sm text-[#6b6b66]">
                Client Portal and Admin Console remain separated so sessions never overlap. Switch to Admin or sign in as a borrower below.
              </p>
              <div className="space-y-2.5 pt-2">
                <Link to="/admin" className="btn-3d-dark px-7 py-3 text-sm w-full">
                  Open Admin Panel <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  onClick={() => onAdminLogout?.()}
                  className="btn-3d-blue px-7 py-3 text-sm w-full"
                >
                  Sign Out Admin &amp; Login as Client
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-extrabold text-[#141414]">
                OTP-Protected User Portal
              </h1>
              <p className="text-sm text-[#6b6b66]">
                Sign in with your Email OTP to view your orders, counselor chat, live case timeline, and privacy controls.
              </p>
              <Link to="/login" className="btn-3d-blue px-7 py-3 text-sm w-full">
                Login with OTP <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  const activeStage = selectedCase?.stageIndex ?? 0;
  const pct =
    selectedCase && selectedCase.otsTarget > 0
      ? Math.min(100, Math.round((selectedCase.savedSoFar / selectedCase.otsTarget) * 100))
      : 0;

  return (
    <div className="bg-white py-8 sm:py-12 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8 min-h-[82vh]">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Logged-in User Profile Header */}
        <div className="tile-box p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#141414]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.svg"
              alt="Debt Relief Counsel Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414]"
            />
            <div>
              <span className="inline-block text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
                VERIFIED BORROWER PORTAL
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] mt-1">
                {session.name}
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">
                {session.email || session.identifier}
                {session.phone && session.phone !== session.identifier ? ` · ${session.phone}` : ''}
                {session.city ? ` · ${session.city}` : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowEnroll((v) => !v)}
              className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {showEnroll ? 'Hide Case Form' : 'New Case / Order'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Portal Navigation Tabs (Overview, Orders, Chat, Security) */}
        <div className="flex flex-wrap gap-2 p-1.5 bg-[#f2f2f0] rounded-2xl border-2 border-[#141414] w-full sm:w-fit">
          {[
            { id: 'overview', label: 'Overview & Timeline', icon: ShieldCheck },
            { id: 'orders', label: `Orders & Cases (${cases.length})`, icon: Package },
            { id: 'chat', label: 'Counselor Chat', icon: MessageSquare },
            { id: 'security', label: 'Security & DPDP', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#141414] text-white'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Logged-in User Account & Case Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ink-card p-4 sm:p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#1f3dff]" /> Account Holder
            </p>
            <p className="text-base sm:text-lg font-extrabold text-[#141414] mt-1 truncate">
              {session.name}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66] truncate">
              {session.email || session.identifier}
            </p>
          </div>

          <div className="ink-card p-4 sm:p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#1f3dff]" /> Location &amp; Status
            </p>
            <p className="text-base sm:text-lg font-extrabold text-[#141414] mt-1">
              {selectedCase?.city || 'India'}
            </p>
            <p className="text-[11px] font-mono-num text-[#1aa451] font-bold">
              {selectedCase?.status || 'READY TO ENROLL'}
            </p>
          </div>

          <div className="ink-card p-4 sm:p-5 bg-[#eef1ff]">
            <p className="text-[11px] font-mono-num text-[#1f3dff] uppercase font-bold flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" /> Enrolled Debt
            </p>
            <p className="text-lg sm:text-2xl font-extrabold font-mono-num text-[#1f3dff] mt-1">
              {selectedCase ? `₹${selectedCase.debtAmount.toLocaleString('en-IN')}` : '—'}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66]">
              {selectedCase ? `${selectedCase.missedEmis} missed EMI(s)` : 'Add details below'}
            </p>
          </div>

          <div className="ink-card p-4 sm:p-5 bg-[#AADF37]">
            <p className="text-[11px] font-mono-num text-[#141414] uppercase font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Est. OTS Target
            </p>
            <p className="text-lg sm:text-2xl font-extrabold font-mono-num text-[#141414] mt-1">
              {selectedCase ? `₹${selectedCase.otsTarget.toLocaleString('en-IN')}` : '—'}
            </p>
            <p className="text-[11px] font-mono-num text-[#141414]/80">
              {selectedCase ? `Priority: ${selectedCase.priority}` : 'Secure Case Vault'}
            </p>
          </div>
        </div>

        {/* Order / Case Confirmation Receipt Banner */}
        {receiptCase && (
          <div className="ink-card bg-[#e9f8d0] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#141414] text-white">
                CONFIRMATION RECEIPT
              </span>
              <h2 className="font-display text-lg font-extrabold text-[#141414]">
                Case #{receiptCase.id} Enrolled Successfully!
              </h2>
              <p className="text-xs text-[#141414]/80">
                Debt: ₹{receiptCase.debtAmount.toLocaleString('en-IN')} · Est. OTS Target: ₹{receiptCase.otsTarget.toLocaleString('en-IN')} · Recorded at {new Date(receiptCase.updatedAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReceiptCase(null)}
              className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Enroll / Save User Debt Details Form */}
        {showEnroll && (
          <form onSubmit={handleEnrollCase} className="ink-card p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#141414]">
                Create Debt Relief Order / Case
              </h2>
              <p className="text-xs text-[#6b6b66] mt-0.5">
                Linked to {session.name} ({session.email || session.identifier}). Saved securely to your private account.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={borrowerName}
                  onChange={(e) => setBorrowerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Contact No. *</label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Alternate Phone Number</label>
                <input
                  type="tel"
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value)}
                  placeholder="Optional backup number"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Email Id *</label>
                <input
                  type="email"
                  required
                  value={emailId}
                  onChange={(e) => setEmailId(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., Pune"
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Profession *</label>
                <select
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm bg-white outline-none"
                >
                  {PROFESSION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Total Unsecured Debt (₹) *</label>
                <input
                  type="number"
                  min={50000}
                  step={10000}
                  value={debtAmount}
                  onChange={(e) => setDebtAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Missed EMIs</label>
                <input
                  type="number"
                  min={0}
                  max={36}
                  value={missedEmis}
                  onChange={(e) => setMissedEmis(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Loan Types</label>
                <input
                  type="text"
                  value={loanTypes}
                  onChange={(e) => setLoanTypes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Monthly Income (₹)</label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Approx CIBIL Score</label>
                <input
                  type="number"
                  min={300}
                  max={900}
                  value={cibilScore}
                  onChange={(e) => setCibilScore(Number(e.target.value))}
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm font-mono-num outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Recovery Harassment *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setRecoveryHarassment(opt)}
                      className={`py-2 rounded-xl text-xs font-bold border-2 transition cursor-pointer ${
                        recoveryHarassment === opt
                          ? opt === 'Yes'
                            ? 'bg-[#ffd0e1] border-[#141414] text-[#141414]'
                            : 'bg-[#AADF37] border-[#141414] text-[#141414]'
                          : 'bg-[#fafaf9] border-[#e8e8e4] text-[#6b6b66]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Financial Hardship Reason</label>
                <input
                  type="text"
                  value={hardshipReason}
                  onChange={(e) => setHardshipReason(e.target.value)}
                  placeholder="Job loss, medical emergency, salary cut..."
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold mb-1">Queries (if any)</label>
                <input
                  type="text"
                  value={queries}
                  onChange={(e) => setQueries(e.target.value)}
                  placeholder="Any specific legal or settlement question..."
                  className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-3d-blue px-6 h-10 text-xs cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Submit & Save Case'}
                </button>
              </div>
            </div>
          </form>
        )}

        {loading ? (
          <div className="ink-card p-10 text-center text-sm font-mono-num text-[#6b6b66]">
            Loading your encrypted case record...
          </div>
        ) : activeTab === 'overview' && selectedCase ? (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Live Case Timeline */}
            <div className="lg:col-span-7 ink-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#141414]">
                    Live Case Timeline
                  </h2>
                  <p className="text-xs text-[#6b6b66] mt-0.5">
                    {selectedCase.loanTypes} · {selectedCase.city}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
                  #{selectedCase.id}
                </span>
              </div>

              <div className="space-y-3.5">
                {STAGE_LABELS.map((label, idx) => {
                  const done = idx < activeStage;
                  const active = idx === activeStage;
                  return (
                    <div
                      key={label}
                      className={`flex items-center gap-3.5 p-3 rounded-2xl border ${
                        active
                          ? 'bg-[#eef1ff] border-[#1f3dff]'
                          : done
                          ? 'bg-[#fafaf9] border-[#e8e8e4]'
                          : 'bg-white border-transparent'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 ${
                          done ? 'text-[#1aa451]' : active ? 'text-[#1f3dff]' : 'text-[#cbcbc6]'
                        }`}
                      />
                      <span
                        className={`text-sm ${
                          done
                            ? 'text-[#141414] font-semibold'
                            : active
                            ? 'text-[#1f3dff] font-bold'
                            : 'text-[#8c8c87]'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {selectedCase.counselorNote && (
                <div className="rounded-2xl bg-[#f2f2f0] p-4 text-xs text-[#141414]">
                  <span className="font-mono-num font-bold uppercase text-[#1f3dff] block mb-1">
                    Advisor Status Note
                  </span>
                  {selectedCase.counselorNote}
                </div>
              )}

              {/* Detailed Borrower & Case Info + Self-Edit */}
              <div className="rounded-2xl border-2 border-[#141414] p-4 space-y-3 bg-[#fafaf9]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] font-bold uppercase text-[#141414]">
                    Case Details &amp; Hardship Profile
                  </span>
                  <button
                    type="button"
                    onClick={() => (editingDetails ? setEditingDetails(false) : startUserEdit())}
                    className="px-3 py-1 rounded-full border border-[#141414] bg-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> {editingDetails ? 'Cancel' : 'Edit My Details'}
                  </button>
                </div>

                {editingDetails ? (
                  <form onSubmit={handleSaveUserDetails} className="grid sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Name</label>
                      <input
                        type="text"
                        value={userDraft.borrowerName || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, borrowerName: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Contact No.</label>
                      <input
                        type="tel"
                        value={userDraft.phone || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, phone: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs font-mono-num bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Alternate Phone Number</label>
                      <input
                        type="tel"
                        value={userDraft.alternatePhone || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, alternatePhone: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs font-mono-num bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Email Id</label>
                      <input
                        type="email"
                        value={userDraft.email || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, email: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">City</label>
                      <input
                        type="text"
                        value={userDraft.city || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, city: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Profession</label>
                      <select
                        value={userDraft.profession || PROFESSION_OPTIONS[0]}
                        onChange={(e) => setUserDraft({ ...userDraft, profession: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      >
                        {PROFESSION_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Total Debt (₹)</label>
                      <input
                        type="number"
                        value={userDraft.debtAmount ?? 0}
                        onChange={(e) => setUserDraft({ ...userDraft, debtAmount: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs font-mono-num bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Missed EMIs</label>
                      <input
                        type="number"
                        value={userDraft.missedEmis ?? 0}
                        onChange={(e) => setUserDraft({ ...userDraft, missedEmis: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs font-mono-num bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Recovery Harassment</label>
                      <select
                        value={userDraft.recoveryHarassment || 'No'}
                        onChange={(e) =>
                          setUserDraft({ ...userDraft, recoveryHarassment: e.target.value as 'Yes' | 'No' })
                        }
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold mb-1">Hardship Reason</label>
                      <input
                        type="text"
                        value={userDraft.hardshipReason || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, hardshipReason: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold mb-1">Queries (if any)</label>
                      <input
                        type="text"
                        value={userDraft.queries || ''}
                        onChange={(e) => setUserDraft({ ...userDraft, queries: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-xl border border-[#141414] text-xs bg-white"
                      />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        disabled={savingDetails}
                        className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" /> {savingDetails ? 'Saving...' : 'Save My Details'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
                    <div><span className="text-[#6b6b66]">Name:</span> <strong>{selectedCase.borrowerName}</strong></div>
                    <div><span className="text-[#6b6b66]">Contact No.:</span> <strong className="font-mono-num">{selectedCase.phone || selectedCase.contact}</strong></div>
                    <div><span className="text-[#6b6b66]">Alternate Phone:</span> <strong className="font-mono-num">{selectedCase.alternatePhone || '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">Email Id:</span> <strong>{selectedCase.email || session.email || '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">Profession:</span> <strong>{selectedCase.profession || '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">Recovery Harassment:</span> <strong className={selectedCase.recoveryHarassment === 'Yes' ? 'text-[#e5484d]' : 'text-[#1aa451]'}>{selectedCase.recoveryHarassment || '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">Monthly Income:</span> <strong className="font-mono-num">{selectedCase.monthlyIncome ? `₹${selectedCase.monthlyIncome.toLocaleString('en-IN')}` : '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">CIBIL Score:</span> <strong className="font-mono-num">{selectedCase.cibilScore || '—'}</strong></div>
                    <div><span className="text-[#6b6b66]">Assigned Advisor:</span> <strong>{selectedCase.assignedCounselor || 'Paras Kumar'}</strong></div>
                    <div><span className="text-[#6b6b66]">RBI Ticket:</span> <strong className="font-mono-num text-[#1f3dff]">{selectedCase.rbiTicketId || 'Pending'}</strong></div>
                    <div className="sm:col-span-2"><span className="text-[#6b6b66]">Hardship Reason:</span> <strong>{selectedCase.hardshipReason || '—'}</strong></div>
                    {selectedCase.queries && (
                      <div className="sm:col-span-2"><span className="text-[#6b6b66]">Queries:</span> <strong>{selectedCase.queries}</strong></div>
                    )}
                    {selectedCase.nextActionTitle && (
                      <div className="sm:col-span-2 bg-[#eef1ff] rounded-xl px-3 py-2 text-[#1f3dff]">
                        <strong>Next Milestone:</strong> {selectedCase.nextActionTitle}
                        {selectedCase.nextActionDate ? ` · Due ${selectedCase.nextActionDate}` : ''}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Savings Vault & Document Locker */}
            <div className="lg:col-span-5 space-y-6">
              <div className="ink-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-[#141414]">
                    OTS Savings Vault
                  </h3>
                  <ShieldCheck className="w-5 h-5 text-[#1f3dff]" />
                </div>
                <p className="text-xs font-mono-num text-[#6b6b66]">
                  Target Settlement Fund: ₹{selectedCase.otsTarget.toLocaleString('en-IN')}
                </p>
                <div className="w-full h-3 rounded-full bg-[#e8e8e4] overflow-hidden">
                  <div
                    className="h-full bg-[#1f3dff] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs font-mono-num font-bold text-[#1f3dff]">
                  ₹{selectedCase.savedSoFar.toLocaleString('en-IN')} Saved ({pct}%)
                </p>
              </div>

              <div className="ink-card p-6 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#141414]">
                  Your Document Locker
                </h3>
                {[
                  {
                    file: `${session.name.replace(/\s+/g, '_')}_Case_${selectedCase.id}.pdf`,
                    kind: 'Case Confirmation & OTS Summary',
                  },
                  {
                    file: 'RBI_Nodal_Complaint_Template.pdf',
                    kind: 'RBI Fair Practices Escalation Draft',
                  },
                  {
                    file: 'Written_Client_Agreement.pdf',
                    kind: 'Debt Relief Counsel Client Representation Summary',
                  },
                ].map((docItem, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 bg-[#f5f5f3] border border-[#e8e8e4] rounded-2xl px-4 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#141414] truncate">
                      <FileText className="w-4 h-4 text-[#1f3dff] shrink-0" />
                      <span className="truncate">{docItem.file}</span>
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const { jsPDF } = await import('jspdf');
                        const pdf = new jsPDF();
                        pdf.setFontSize(18);
                        pdf.text('Debt Relief Counsel — Legal Debt Resolution Record', 18, 22);
                        pdf.setFontSize(11);
                        pdf.text(`Document: ${docItem.kind}`, 18, 34);
                        pdf.text(`Case ID: #${selectedCase.id}`, 18, 44);
                        pdf.text(`Borrower: ${selectedCase.borrowerName}`, 18, 52);
                        pdf.text(`Contact: ${selectedCase.contact} ${selectedCase.email ? `(${selectedCase.email})` : ''}`, 18, 60);
                        pdf.text(`City: ${selectedCase.city}`, 18, 68);
                        pdf.text(`Total Enrolled Debt: INR ${selectedCase.debtAmount.toLocaleString('en-IN')}`, 18, 78);
                        pdf.text(`Estimated OTS Target: INR ${selectedCase.otsTarget.toLocaleString('en-IN')}`, 18, 86);
                        pdf.text(`Status: ${selectedCase.status} (${STAGE_LABELS[selectedCase.stageIndex] || STAGE_LABELS[0]})`, 18, 94);
                        pdf.text(`Assigned Advisor: ${selectedCase.assignedCounselor || 'Paras Kumar'}`, 18, 102);
                        pdf.text(`Advisor Note: ${selectedCase.counselorNote}`, 18, 112, { maxWidth: 170 });
                        pdf.setFontSize(9);
                        pdf.text('Managed by Paras Kumar · https://loanmukti.neeshant.in · We do not provide loans.', 18, 280);
                        pdf.save(docItem.file);
                      }}
                      className="font-mono-num text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#AADF37] border border-[#141414] inline-flex items-center gap-1 shrink-0 cursor-pointer hover:bg-[#1f3dff] hover:text-white transition"
                    >
                      <Download className="w-3 h-3" /> PDF
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === 'orders' ? (
          <div className="ink-card p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[#141414]">
                Your Enrolled Orders &amp; Debt Cases
              </h2>
              <button
                type="button"
                onClick={() => setShowEnroll(true)}
                className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
              >
                + Add Order
              </button>
            </div>
            {cases.length === 0 ? (
              <p className="text-sm text-[#6b6b66]">
                No orders yet. Click &ldquo;+ Add Order&rdquo; to enroll your first debt relief case.
              </p>
            ) : (
              <div className="space-y-3">
                {cases.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedCase(c);
                      setActiveTab('overview');
                    }}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition flex flex-wrap items-center justify-between gap-3 ${
                      selectedCase?.id === c.id
                        ? 'border-[#1f3dff] bg-[#eef1ff]/50'
                        : 'border-[#e8e8e4] hover:border-[#141414]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#141414] text-white">
                          #{c.id}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-[#1f3dff]">{c.status}</span>
                      </div>
                      <p className="font-bold text-sm text-[#141414] mt-1">
                        {c.loanTypes} · {c.city}
                      </p>
                      <p className="text-xs text-[#6b6b66]">{c.counselorNote}</p>
                    </div>
                    <div className="text-right font-mono-num">
                      <p className="text-sm font-extrabold text-[#141414]">
                        ₹{c.debtAmount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[11px] text-[#1aa451] font-bold">
                        OTS Target: ₹{c.otsTarget.toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'chat' ? (
          <div className="ink-card p-6 sm:p-8 flex flex-col h-[480px]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#e8e8e4]">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#141414]">
                  Counselor Chat {selectedCase ? `· #${selectedCase.id}` : ''}
                </h2>
                <p className="text-xs text-[#6b6b66]">
                  Live two-way chat with your Debt Relief Counsel Advisor ({selectedCase?.assignedCounselor || 'Paras Kumar'})
                </p>
              </div>
              <div className="flex items-center gap-2">
                {activeChatId && (
                  <button
                    type="button"
                    onClick={() => fetchCaseMessages(activeChatId).then(setMessages)}
                    className="px-3 py-1 rounded-full border border-[#141414] bg-[#fafaf9] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Sync
                  </button>
                )}
                <span className="text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
                  DPDP PROTECTED
                </span>
              </div>
            </div>

            <>
              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm ${
                        m.sender === 'user'
                          ? 'bg-[#1f3dff] text-white'
                          : 'bg-[#f2f2f0] text-[#141414] border border-[#e8e8e4]'
                      }`}
                    >
                      <p className="text-[10px] font-mono-num opacity-75 mb-1">
                        {m.senderName}
                      </p>
                      <p>{m.text}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSendChat} className="pt-3 border-t border-[#e8e8e4] flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type recovery call update or question..."
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
                />
                <button type="submit" className="btn-3d-blue px-5 text-xs cursor-pointer">
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            </>
          </div>
        ) : activeTab === 'security' ? (
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="ink-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#141414]">
                Session &amp; Identity Security
              </h2>
              <ul className="space-y-2 text-xs text-[#141414]">
                <li><strong>Account Name:</strong> {session.name}</li>
                <li><strong>Verified Email:</strong> {session.email || session.identifier}</li>
                {session.phone && <li><strong>Mobile Number:</strong> {session.phone}</li>}
                {session.city && <li><strong>City:</strong> {session.city}</li>}
                <li><strong>Verification:</strong> Email OTP Verified</li>
                <li><strong>Status:</strong> Active &amp; Encrypted</li>
              </ul>
            </div>

            <div className="ink-card p-6 space-y-3">
              <h2 className="font-display text-lg font-extrabold text-[#141414]">
                DPDP Act 2023 &amp; Privacy Controls
              </h2>
              <ul className="space-y-2 text-xs text-[#6b6b66]">
                <li className="text-[#141414]">✓ <strong>PAN Auto-Masking:</strong> Active (`XXXXX1234F`)</li>
                <li className="text-[#141414]">✓ <strong>Zero-Knowledge Tools:</strong> CIBIL &amp; RBI PDFs run 100% locally in browser</li>
                <li className="text-[#141414]">✓ <strong>Private Account Isolation:</strong> Strictly scoped to your verified account</li>
                <li className="text-[#141414]">✓ <strong>Consent Version:</strong> `LM-DPDP-2026-v1.0`</li>
              </ul>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
