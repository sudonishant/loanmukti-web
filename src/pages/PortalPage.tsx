import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileText, ShieldCheck, Users, LogOut, Lock } from 'lucide-react';

interface PortalPageProps {
  userEmail: string | null;
  onLogout: () => void;
}

export const PortalPage: React.FC<PortalPageProps> = ({ userEmail, onLogout }) => {
  const [view, setView] = useState<'client' | 'crm'>('client');

  const stages = [
    { label: 'Case Registered', done: true },
    { label: 'Documents & CIBIL Audited', done: true },
    { label: 'Anti-Harassment Shield Active', done: true },
    { label: 'Bank OTS Negotiation (In Progress)', done: false, active: true },
    { label: 'OTS Settlement Letter Issued', done: false },
    { label: 'Official NOC & Case Closed', done: false },
  ];

  const crmLeads = [
    { id: 'LM-9041', name: 'Amit Sharma', debt: '₹8,50,000', emis: 3, score: 'HOT', status: 'NEW' },
    { id: 'LM-9042', name: 'Priya Nair', debt: '₹14,20,000', emis: 4, score: 'HOT', status: 'CONTACTED' },
    { id: 'LM-9043', name: 'Vikas Yadav', debt: '₹4,80,000', emis: 1, score: 'WARM', status: 'ENROLLED' },
  ];

  if (!userEmail) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#F6EFE2] px-4 py-20">
        <div className="max-w-md w-full text-center bg-[#FFFBF5] border border-[#D5B98C] rounded-[2rem] p-10 shadow-lg">
          <Lock className="w-10 h-10 text-[#5B170E] mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-[#110503] mb-2">Protected Client Portal</h1>
          <p className="text-sm text-[#675440] mb-6">
            Please sign in with your Email &amp; Password to view your live case timeline, settlement savings vault, and document locker.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2] font-bold text-sm"
          >
            Go to Sign In Page
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F6EFE2] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 min-h-[80vh]">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#5B170E] text-[#F6EFE2] rounded-3xl p-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8E7B0] font-semibold">
              Authenticated via Firebase Email Auth
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">Welcome, {userEmail}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setView(view === 'client' ? 'crm' : 'client')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E8E7B0] text-[#110503] text-xs font-bold cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              {view === 'client' ? 'Switch to Admin CRM' : 'Switch to Client View'}
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D5B98C]/40 text-xs font-semibold hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {view === 'client' ? (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Case Timeline */}
            <div className="lg:col-span-7 bg-[#FFFBF5] border border-[#D5B98C] rounded-3xl p-7">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#110503]">Live Case Timeline</h2>
                <span className="font-mono-num text-xs font-bold px-3 py-1 rounded-full bg-[#E8E7B0] text-[#5B170E]">
                  #LM-2026-842
                </span>
              </div>
              <div className="space-y-4">
                {stages.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-3.5">
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        s.done ? 'text-[#5B170E]' : s.active ? 'text-[#A54E2D]' : 'text-[#D5B98C]'
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        s.done ? 'text-[#110503] font-semibold' : s.active ? 'text-[#5B170E] font-bold' : 'text-[#675440]/60'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Savings Vault & Document Locker */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#FFFBF5] border border-[#D5B98C] rounded-3xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#110503]">OTS Savings Vault</h3>
                  <ShieldCheck className="w-5 h-5 text-[#5B170E]" />
                </div>
                <p className="text-xs text-[#675440]">Target Settlement Fund: ₹4,25,000</p>
                <div className="w-full h-3 rounded-full bg-[#E7DCC9] overflow-hidden">
                  <div className="h-full w-3/5 bg-[#5B170E] rounded-full" />
                </div>
                <p className="text-xs font-mono-num font-bold text-[#5B170E]">₹2,55,000 Saved (60%)</p>
              </div>

              <div className="bg-[#FFFBF5] border border-[#D5B98C] rounded-3xl p-6 space-y-3">
                <h3 className="text-lg font-bold text-[#110503]">Encrypted Document Locker</h3>
                {['CIBIL_Summary_Masked.pdf', 'RBI_Nodal_Complaint_HDFC.pdf', 'Written_Client_Agreement.pdf'].map((doc, i) => (
                  <div key={i} className="flex items-center justify-between bg-[#F6EFE2] border border-[#D5B98C]/70 rounded-2xl px-4 py-2.5 text-xs">
                    <span className="flex items-center gap-2 font-medium text-[#110503]">
                      <FileText className="w-4 h-4 text-[#5B170E]" /> {doc}
                    </span>
                    <span className="font-mono-num text-[10px] font-bold text-[#5B170E]">VERIFIED</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Admin Counselor CRM Table */
          <div className="bg-[#FFFBF5] border border-[#D5B98C] rounded-3xl p-7 overflow-x-auto">
            <h2 className="text-xl font-bold text-[#110503] mb-4">Counselor CRM — Scored Leads (Firestore)</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#D5B98C] text-xs uppercase text-[#675440]">
                  <th className="py-3">Lead ID</th>
                  <th className="py-3">Borrower</th>
                  <th className="py-3">Total Debt</th>
                  <th className="py-3">Missed EMIs</th>
                  <th className="py-3">Priority</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DCC9]">
                {crmLeads.map((l) => (
                  <tr key={l.id}>
                    <td className="py-3 font-mono-num font-bold text-[#5B170E]">{l.id}</td>
                    <td className="py-3 font-semibold text-[#110503]">{l.name}</td>
                    <td className="py-3 font-mono-num">{l.debt}</td>
                    <td className="py-3 font-mono-num">{l.emis}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E8E7B0] text-[#5B170E]">{l.score}</span>
                    </td>
                    <td className="py-3 font-mono-num text-xs font-semibold text-[#675440]">{l.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
