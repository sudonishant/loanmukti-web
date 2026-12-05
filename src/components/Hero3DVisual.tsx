import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, AlertTriangle, Lock, Sparkles, PhoneOff } from 'lucide-react';

export const Hero3DVisual: React.FC = () => {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [settled, setSettled] = useState(true);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: -y * 16, y: x * 20 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      className="relative w-full max-w-lg mx-auto perspective-1200 select-none py-6"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Warm Champagne Gold & Terracotta Glow */}
      <div className="absolute -inset-6 bg-gradient-to-tr from-[#D5B98C]/25 via-[#A54E2D]/20 to-transparent rounded-full blur-3xl animate-pulse-glow pointer-events-none" />

      <motion.div
        animate={{ rotateX: rotate.x, rotateY: rotate.y }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="relative preserve-3d"
      >
        {/* Main 3D Editorial Card */}
        <div
          className={`relative rounded-[2rem] p-6 sm:p-7 border shadow-2xl transition-all duration-500 ${
            settled
              ? 'bg-gradient-to-br from-[#230906] via-[#170604] to-[#110503] border-[#D5B98C]/40 shadow-black/50'
              : 'bg-gradient-to-br from-[#3D100A] via-[#240805] to-[#110503] border-[#A54E2D]/60 shadow-black/50'
          }`}
        >
          {/* Top Row */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
                  settled
                    ? 'bg-[#D5B98C]/15 border-[#D5B98C]/45 text-[#E8E7B0]'
                    : 'bg-[#A54E2D]/25 border-[#A54E2D]/60 text-[#F6EFE2]'
                }`}
              >
                {settled ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#D5B98C] font-semibold">
                  LoanMukti Legal Shield
                </p>
                <p className="text-sm font-semibold text-[#F6EFE2]">
                  {settled ? 'OTS Approved · NOC Issued' : 'High Recovery Stress'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSettled((s) => !s)}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#E7DCC9]/15 hover:bg-[#E7DCC9]/25 text-[#F6EFE2] border border-[#D5B98C]/35 transition cursor-pointer"
            >
              {settled ? 'View Before' : 'Simulate Relief'}
            </button>
          </div>

          {/* Financial Telemetry */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="rounded-2xl bg-[#F6EFE2]/[0.06] border border-[#D5B98C]/20 p-4">
              <p className="text-xs text-[#D5B98C]/80 mb-1">Total Unsecured Debt</p>
              <p className="text-xl sm:text-2xl font-bold font-mono-num text-[#F6EFE2]">
                ₹12,40,000
              </p>
              <p className="text-[11px] text-[#E7DCC9]/65 mt-1">3 Cards · 2 Personal Loans</p>
            </div>
            <div className="rounded-2xl bg-[#F6EFE2]/[0.06] border border-[#D5B98C]/20 p-4">
              <p className="text-xs text-[#D5B98C]/80 mb-1">
                {settled ? 'Est. OTS Settlement' : 'Monthly EMI Burden'}
              </p>
              <p
                className={`text-xl sm:text-2xl font-bold font-mono-num ${
                  settled ? 'text-[#E8E7B0]' : 'text-[#F29D7E]'
                }`}
              >
                {settled ? '₹5,58,000' : '₹54,200/mo'}
              </p>
              <p className="text-[11px] text-[#E7DCC9]/65 mt-1">
                {settled ? 'Est. 55% Debt Reduction*' : '3 Missed EMIs · Escalated'}
              </p>
            </div>
          </div>

          {/* Status Bar */}
          <div className="rounded-2xl bg-black/35 border border-[#D5B98C]/20 p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {settled ? (
                <CheckCircle2 className="w-5 h-5 text-[#E8E7B0] shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-[#F29D7E] shrink-0" />
              )}
              <span className="text-xs sm:text-sm text-[#F6EFE2] font-medium">
                {settled
                  ? 'Harassment Shield Active · RBI Ready'
                  : '18+ Recovery Calls/Day · Notice Risk'}
              </span>
            </div>
            <span
              className={`text-[11px] font-mono-num font-bold px-2.5 py-1 rounded-full ${
                settled
                  ? 'bg-[#D5B98C]/20 text-[#E8E7B0]'
                  : 'bg-[#A54E2D]/35 text-[#F6EFE2]'
              }`}
            >
              {settled ? 'PROTECTED' : 'AT RISK'}
            </span>
          </div>

          {/* Bottom Security Footer */}
          <div className="mt-5 pt-4 border-t border-[#D5B98C]/15 flex items-center justify-between text-[11px] text-[#D5B98C]/80">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#E8E7B0]" />
              DPDP 2023 Encrypted · Zero-Knowledge
            </span>
            <span className="font-mono-num text-[#E7DCC9]">CASE #LM-2026</span>
          </div>
        </div>

        {/* Floating Satellite Badge 1 */}
        <div
          className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-5 px-4 py-2.5 rounded-full bg-[#F6EFE2] border border-[#D5B98C] shadow-xl animate-float-slow"
          style={{ transform: 'translateZ(45px)' }}
        >
          <PhoneOff className="w-4 h-4 text-[#5B170E]" />
          <div className="text-left">
            <p className="text-[11px] font-bold text-[#110503]">8 AM – 7 PM RBI Rule</p>
            <p className="text-[10px] text-[#675440]">Anti-Harassment Active</p>
          </div>
        </div>

        {/* Floating Satellite Badge 2 */}
        <div
          className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-5 px-4 py-2.5 rounded-full bg-[#E8E7B0] border border-[#BD9567] shadow-xl animate-float-slow"
          style={{ transform: 'translateZ(35px)', animationDelay: '1.5s' }}
        >
          <Sparkles className="w-4 h-4 text-[#5B170E]" />
          <div className="text-left">
            <p className="text-[11px] font-bold text-[#110503]">100% Free Tools</p>
            <p className="text-[10px] text-[#5B170E]">CIBIL Analyzer & RBI PDF</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
