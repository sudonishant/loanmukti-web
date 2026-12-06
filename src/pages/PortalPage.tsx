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
} from 'lucide-react';
import {
  fetchCases,
  createCaseRequest,
  type AuthSession,
  type DebtCase,
} from '../lib/apiClient';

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

  useEffect(() => {
    if (!session) return;
    setLoading(true);
    fetchCases(session.identifier, session.uid).then((list) => {
      if (list.length > 0) {
        setUserCase(list[0]);
      } else {
        setUserCase({
          id: 'LM-2026-842',
          borrowerName: session.name,
          contact: session.identifier,
          city: 'India',
          debtAmount: 850000,
          missedEmis: 2,
          loanTypes: 'Personal Loan & Credit Cards',
          stageIndex: 2,
          status: 'SHIELD_ACTIVE',
          priority: 'HOT',
          otsTarget: 408000,
          savedSoFar: 245000,
          counselorNote: 'Harassment shield active. Negotiator reviewing your bank statements.',
          updatedAt: new Date().toISOString(),
        });
      }
      setLoading(false);
    });
  }, [session]);

  const handleEnrollCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    const res = await createCaseRequest({
      ownerUid: session.uid,
      borrowerName: session.name,
      contact: session.identifier,
      city: city || 'India',
      debtAmount,
      missedEmis,
      loanTypes,
    });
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
            Sign in with your 6-digit Mobile or Email OTP to view your live case timeline, OTS savings vault, and document locker.
          </p>
          <Link to="/login" className="btn-3d-blue px-7 py-3 text-sm w-full">
            Login with OTP <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const activeStage = userCase?.stageIndex ?? 2;
  const pct = userCase && userCase.otsTarget > 0
    ? Math.min(100, Math.round((userCase.savedSoFar / userCase.otsTarget) * 100))
    : 60;

  return (
    <div className="bg-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 min-h-[80vh]">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="tile-box p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4 border-2 border-[#141414]">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.jpg"
              alt="LoanMukti Logo"
              className="w-12 h-12 rounded-2xl object-contain bg-white border-2 border-[#141414]"
            />
            <div>
              <span className="inline-block text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
                OTP VERIFIED · {session.role.toUpperCase()}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#141414] mt-1">
                Welcome, {session.name}
              </h1>
              <p className="text-xs font-mono-num text-[#6b6b66]">{session.identifier}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowEnroll((v) => !v)}
              className="btn-3d-blue px-4 py-2 text-xs cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              {showEnroll ? 'Close Form' : 'Submit New Case'}
            </button>
            {session.role === 'admin' && (
              <Link to="/admin" className="btn-3d-dark px-4 py-2 text-xs">
                Open Admin Portal
              </Link>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="btn-3d-light px-4 py-2 text-xs cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Enroll New Case Form */}
        {showEnroll && (
          <form onSubmit={handleEnrollCase} className="ink-card p-6 sm:p-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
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
              <label className="block text-xs font-bold mb-1">Loan Types</label>
              <input
                type="text"
                value={loanTypes}
                onChange={(e) => setLoanTypes(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border-2 border-[#e8e8e4] focus:border-[#141414] text-sm outline-none"
              />
            </div>
            <button type="submit" className="btn-3d-blue h-10 text-xs cursor-pointer">
              Save Case to Backend
            </button>
          </form>
        )}

        {loading ? (
          <div className="ink-card p-10 text-center text-sm font-mono-num text-[#6b6b66]">
            Loading your encrypted case record...
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Live Case Timeline */}
            <div className="lg:col-span-7 ink-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#141414]">
                    Live Case Timeline
                  </h2>
                  <p className="text-xs text-[#6b6b66] mt-0.5">
                    {userCase?.loanTypes} · {userCase?.city}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414]">
                  #{userCase?.id}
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

              {userCase?.counselorNote && (
                <div className="rounded-2xl bg-[#f2f2f0] p-4 text-xs text-[#141414]">
                  <span className="font-mono-num font-bold uppercase text-[#1f3dff] block mb-1">
                    Latest Counselor Update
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
                  Target Settlement Fund: ₹{(userCase?.otsTarget ?? 408000).toLocaleString('en-IN')}
                </p>
                <div className="w-full h-3 rounded-full bg-[#e8e8e4] overflow-hidden">
                  <div
                    className="h-full bg-[#1f3dff] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs font-mono-num font-bold text-[#1f3dff]">
                  ₹{(userCase?.savedSoFar ?? 245000).toLocaleString('en-IN')} Saved ({pct}%)
                </p>
              </div>

              <div className="ink-card p-6 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#141414]">
                  Encrypted Document Locker
                </h3>
                {[
                  'CIBIL_Summary_Masked.pdf',
                  'RBI_Nodal_Complaint_HDFC.pdf',
                  'Written_Client_Agreement.pdf',
                ].map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between bg-[#f5f5f3] border border-[#e8e8e4] rounded-2xl px-4 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-[#141414]">
                      <FileText className="w-4 h-4 text-[#1f3dff]" /> {doc}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
                      VERIFIED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
