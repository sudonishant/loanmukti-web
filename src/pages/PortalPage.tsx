import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  type DebtCase,
} from '../lib/apiClient';
import type { AuthSession } from '../lib/session';

interface PortalPageProps {
  session: AuthSession | null;
  onLogout: () => void;
}

const STAGE_LABELS = [
  'Case Registered',
  'Documents & CIBIL Audited',
  'Anti-Harassment Shield Active',
  'Bank OTS Negotiation (In Progress)',
  'OTS Settlement Letter Issued',
  'Official NOC & Case Closed',
];

export const PortalPage: React.FC<PortalPageProps> = ({ session, onLogout }) => {
  const [userCase, setUserCase] = useState<DebtCase | null>(null);
  const [loading, setLoading] = useState(false);
  const [showEnroll, setShowEnroll] = useState(false);
  const [city, setCity] = useState('');
  const [debtAmount, setDebtAmount] = useState(650000);
  const [missedEmis, setMissedEmis] = useState(2);
  const [loanTypes, setLoanTypes] = useState('Credit Cards & Personal Loan');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    fetchCases(session.identifier, session.uid).then((list) => {
      if (list.length > 0) {
        setUserCase(list[0]);
        setShowEnroll(false);
      } else {
        setUserCase(null);
        setShowEnroll(true);
      }
      setLoading(false);
    });
  }, [session]);

  const handleEnrollCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setSaving(true);
    const res = await createCaseRequest({
      ownerUid: session.uid,
      borrowerName: session.name,
      contact: session.identifier,
      city: city || 'India',
      debtAmount,
      missedEmis,
      loanTypes,
    });
    setSaving(false);
    if (res.ok && res.caseItem) {
      setUserCase(res.caseItem);
      setShowEnroll(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-white px-4 py-16">
        <div className="max-w-md w-full text-center ink-card p-8 sm:p-10">
          <div className="w-12 h-12 rounded-2xl bg-[#eef1ff] border-2 border-[#141414] flex items-center justify-center mx-auto mb-4 text-[#1f3dff]">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#141414] mb-2">
            OTP-Protected User Portal
          </h1>
          <p className="text-sm text-[#6b6b66] mb-6">
            Sign in with your 6-digit Mobile or Email OTP to view your profile, live case timeline, OTS savings vault, and document locker.
          </p>
          <Link to="/login" className="btn-3d-blue px-7 py-3 text-sm w-full">
            Login with OTP <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeStage = userCase?.stageIndex ?? 0;
  const pct =
    userCase && userCase.otsTarget > 0
      ? Math.min(100, Math.round((userCase.savedSoFar / userCase.otsTarget) * 100))
      : 0;

  return (
    <div className="bg-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 min-h-[80vh]">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Logged-in User Profile Header */}
        <div className="tile-box p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#141414]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="LoanMukti Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414]"
            />
            <div>
              <span className="inline-block text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
                VERIFIED VIA {session.provider === 'firebase-phone' ? 'FIREBASE PHONE OTP' : 'OTP AUTH'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] mt-1">
                {session.name}
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">
                {session.identifier}
                {session.uid ? ` · UID: ${session.uid.slice(0, 10)}...` : ''}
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
              {showEnroll ? 'Hide Case Form' : userCase ? 'Add Another Case' : 'Add My Debt Details'}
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

        {/* Logged-in User Account & Case Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ink-card p-4 sm:p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#1f3dff]" /> Account Holder
            </p>
            <p className="text-base sm:text-lg font-extrabold text-[#141414] mt-1 truncate">
              {session.name}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66] truncate">{session.identifier}</p>
          </div>

          <div className="ink-card p-4 sm:p-5">
            <p className="text-[11px] font-mono-num text-[#6b6b66] uppercase font-bold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#1f3dff]" /> Location &amp; Status
            </p>
            <p className="text-base sm:text-lg font-extrabold text-[#141414] mt-1">
              {userCase?.city || 'India'}
            </p>
            <p className="text-[11px] font-mono-num text-[#1aa451] font-bold">
              {userCase?.status || 'PENDING ENROLLMENT'}
            </p>
          </div>

          <div className="ink-card p-4 sm:p-5 bg-[#eef1ff]">
            <p className="text-[11px] font-mono-num text-[#1f3dff] uppercase font-bold flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" /> Enrolled Debt
            </p>
            <p className="text-lg sm:text-2xl font-extrabold font-mono-num text-[#1f3dff] mt-1">
              {userCase ? `₹${userCase.debtAmount.toLocaleString('en-IN')}` : '—'}
            </p>
            <p className="text-[11px] font-mono-num text-[#6b6b66]">
              {userCase ? `${userCase.missedEmis} missed EMI(s)` : 'Add debt details below'}
            </p>
          </div>

          <div className="ink-card p-4 sm:p-5 bg-[#AADF37]">
            <p className="text-[11px] font-mono-num text-[#141414] uppercase font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Est. OTS Target
            </p>
            <p className="text-lg sm:text-2xl font-extrabold font-mono-num text-[#141414] mt-1">
              {userCase ? `₹${userCase.otsTarget.toLocaleString('en-IN')}` : '—'}
            </p>
            <p className="text-[11px] font-mono-num text-[#141414]/80">
              {userCase ? `Priority: ${userCase.priority}` : 'Save to Firebase'}
            </p>
          </div>
        </div>

        {/* Enroll / Save User Debt Details Form */}
        {showEnroll && (
          <form onSubmit={handleEnrollCase} className="ink-card p-6 sm:p-8 space-y-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#141414]">
                Save Your Debt Case to Firebase
              </h2>
              <p className="text-xs text-[#6b6b66] mt-0.5">
                Linked to {session.name} ({session.identifier}). Your data is saved safely in Cloud Firestore.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="block text-xs font-bold mb-1">City</label>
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
                <label className="block text-xs font-bold mb-1">Total Unsecured Debt (₹)</label>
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
              <button
                type="submit"
                disabled={saving}
                className="btn-3d-blue h-10 text-xs cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save to Firebase'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="ink-card p-10 text-center text-sm font-mono-num text-[#6b6b66]">
            Loading your encrypted case record from Firebase...
          </div>
        ) : userCase ? (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Live Case Timeline */}
            <div className="lg:col-span-7 ink-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#141414]">
                    Live Case Timeline
                  </h2>
                  <p className="text-xs text-[#6b6b66] mt-0.5">
                    {userCase.loanTypes} · {userCase.city}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
                  #{userCase.id}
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

              {userCase.counselorNote && (
                <div className="rounded-2xl bg-[#f2f2f0] p-4 text-xs text-[#141414]">
                  <span className="font-mono-num font-bold uppercase text-[#1f3dff] block mb-1">
                    Case Status Note
                  </span>
                  {userCase.counselorNote}
                </div>
              )}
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
                  Target Settlement Fund: ₹{userCase.otsTarget.toLocaleString('en-IN')}
                </p>
                <div className="w-full h-3 rounded-full bg-[#e8e8e4] overflow-hidden">
                  <div
                    className="h-full bg-[#1f3dff] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs font-mono-num font-bold text-[#1f3dff]">
                  ₹{userCase.savedSoFar.toLocaleString('en-IN')} Saved ({pct}%)
                </p>
              </div>

              <div className="ink-card p-6 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#141414]">
                  Your Document Locker
                </h3>
                {[
                  `${session.name.replace(/\s+/g, '_')}_Case_${userCase.id}.pdf`,
                  'RBI_Nodal_Complaint_Template.pdf',
                  'Written_Client_Agreement.pdf',
                ].map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-[#f5f5f3] border border-[#e8e8e4] rounded-2xl px-4 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#141414] truncate">
                      <FileText className="w-4 h-4 text-[#1f3dff] shrink-0" />
                      <span className="truncate">{doc}</span>
                    </span>
                    <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#AADF37] border border-[#141414] shrink-0">
                      READY
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
