import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Sparkles,
  PhoneOff,
  Scale,
  FileCheck2,
  TrendingDown,
} from 'lucide-react';
import { LeftProblemCartoon2D } from './Hero2DCartoon';

export const Hero3DVisual: React.FC = () => {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [settled, setSettled] = useState(true);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: -y * 12, y: x * 16 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  const milestones = [
    { label: 'Legal Notice', done: settled },
    { label: 'RBI Shield', done: settled },
    { label: 'OTS & NOC', done: settled },
  ];

  return (
    <div
      className="relative w-full max-w-xl mx-auto perspective-1200 select-none py-5"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Left Handwritten Cobalt Annotation + 2D Problem/Shield Cartoon (Desktop) */}
      <div className="hidden lg:block absolute -left-48 top-4 w-40 text-right pointer-events-none">
        <p className="font-hand text-xl text-[#1f3dff] leading-tight -rotate-6">
          100% legal &amp; confidential protection
        </p>
        <svg
          className="w-14 h-9 ml-auto mt-1 text-[#1f3dff]"
          viewBox="0 0 80 50"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        >
          <path d="M5 10 C 30 35, 55 38, 72 28" />
          <path d="M62 22 L73 28 L64 36" />
        </svg>
      </div>
      <div className="hidden lg:block absolute -left-56 top-24 z-0">
        <LeftProblemCartoon2D protectedMode={settled} />
      </div>

      {/* Right Speech Bubble Pill (Desktop) */}
      <div className="hidden lg:flex items-center gap-2 absolute -right-28 top-16 z-20 ink-pill rotate-3 px-4 py-2 rounded-full">
        <span className="text-xs font-bold text-[#141414]">Hi, need relief?</span>
        <span className="w-6 h-6 rounded-full bg-[#1f3dff] text-white flex items-center justify-center text-xs">
          👋
        </span>
      </div>

      <motion.div
        animate={{ rotateX: rotate.x, rotateY: rotate.y }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="relative preserve-3d"
      >
        {/* Premium Neo-Brutalist Legal Shield Card */}
        <div className="ink-card overflow-hidden bg-white">
          {/* Top Branded Header Strip */}
          <div className="bg-[#f8f8f5] border-b-2 border-[#141414] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 border-[#141414] shadow-[0_2px_0_#141414] transition-colors ${
                  settled ? 'bg-[#AADF37] text-[#141414]' : 'bg-[#ffd0e1] text-[#141414]'
                }`}
              >
                {settled ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#1aa451] animate-pulse" />
                  <p className="text-[10px] sm:text-[11px] font-mono-num uppercase tracking-wider text-[#6b6b66] font-bold">
                    DebtStride - Legal · Legal Shield
                  </p>
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-[#141414]">
                  {settled ? 'OTS Approved · NOC Ready' : 'High Recovery Stress'}
                </p>
              </div>
            </div>

            {/* Clear Segmented Before / After Toggle */}
            <div className="inline-flex items-center rounded-full bg-white border-2 border-[#141414] p-0.5 shadow-[0_2px_0_#141414]">
              <button
                type="button"
                onClick={() => setSettled(false)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  !settled
                    ? 'bg-[#141414] text-white'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                Before
              </button>
              <button
                type="button"
                onClick={() => setSettled(true)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  settled
                    ? 'bg-[#1f3dff] text-white'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                With Shield
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6 pb-7 sm:pb-8 space-y-4">
            {/* Primary Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-[#f5f5f3] border-2 border-[#141414]/15 p-3.5 sm:p-4 text-left relative">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p className="text-[10px] sm:text-[11px] font-mono-num text-[#6b6b66] font-semibold">
                    TOTAL DEBT
                  </p>
                  <Scale className="w-3.5 h-3.5 text-[#6b6b66]" />
                </div>
                <p className="text-lg sm:text-2xl font-extrabold font-mono-num text-[#141414] tracking-tight">
                  ₹12,40,000
                </p>
                <p className="text-[11px] text-[#6b6b66] mt-1 font-medium">3 Cards · 2 Personal</p>
              </div>

              <div
                className={`rounded-2xl border-2 p-3.5 sm:p-4 text-left transition-colors ${
                  settled
                    ? 'bg-[#eef1ff] border-[#1f3dff]/30'
                    : 'bg-[#fff2f5] border-[#e5484d]/35'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <p
                    className={`text-[10px] sm:text-[11px] font-mono-num font-bold ${
                      settled ? 'text-[#1f3dff]' : 'text-[#e5484d]'
                    }`}
                  >
                    {settled ? 'OTS TARGET' : 'MONTHLY EMI'}
                  </p>
                  <TrendingDown
                    className={`w-3.5 h-3.5 ${settled ? 'text-[#1f3dff]' : 'text-[#e5484d]'}`}
                  />
                </div>
                <p
                  className={`text-lg sm:text-2xl font-extrabold font-mono-num tracking-tight ${
                    settled ? 'text-[#1f3dff]' : 'text-[#e5484d]'
                  }`}
                >
                  {settled ? '₹5,58,000' : '₹54,200/mo'}
                </p>
                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full ${
                      settled
                        ? 'bg-[#AADF37] text-[#141414] border border-[#141414]'
                        : 'bg-[#ffd0e1] text-[#141414]'
                    }`}
                  >
                    {settled ? 'Save ₹6.82L (55%*)' : '3 Missed · Penalized'}
                  </span>
                </div>
              </div>
            </div>

            {/* Relief Progress & 3-Step Legal Milestones */}
            <div className="rounded-2xl bg-[#fafaf8] border border-[#e5e5df] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[#141414] flex items-center gap-1.5">
                  <FileCheck2 className="w-3.5 h-3.5 text-[#1f3dff]" />
                  {settled ? 'Resolution & Harassment Shield Progress' : 'Unprotected Exposure Risk'}
                </span>
                <span className="font-mono-num font-bold text-[#1f3dff]">
                  {settled ? '100% Shielded' : '22% Risk'}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#e8e8e2] overflow-hidden border border-[#141414]/15">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    settled ? 'w-full bg-gradient-to-r from-[#1f3dff] to-[#1aa451]' : 'w-[28%] bg-[#e5484d]'
                  }`}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {milestones.map((m, idx) => (
                  <div
                    key={m.label}
                    className={`rounded-xl px-2.5 py-1.5 border text-left flex items-center gap-1.5 ${
                      m.done
                        ? 'bg-white border-[#141414]/20 text-[#141414]'
                        : 'bg-[#fff5f7] border-[#e5484d]/25 text-[#6b6b66]'
                    }`}
                  >
                    {m.done ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1aa451] shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-[#e5484d] shrink-0" />
                    )}
                    <span className="text-[10px] font-bold truncate">
                      0{idx + 1} {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Strip */}
            <div className="rounded-2xl bg-[#f5f7ff] border border-[#1f3dff]/20 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-left">
                {settled ? (
                  <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#e5484d] shrink-0" />
                )}
                <span className="text-xs font-semibold text-[#141414]">
                  {settled
                    ? 'Harassment Shield Active · RBI 2026 Compliant'
                    : '18+ Recovery Calls/Day · Legal Notice Risk'}
                </span>
              </div>
              <span
                className={`text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full border border-[#141414] shrink-0 ${
                  settled ? 'bg-[#AADF37] text-[#141414]' : 'bg-[#ffd0e1] text-[#141414]'
                }`}
              >
                {settled ? 'PROTECTED' : 'AT RISK'}
              </span>
            </div>

            {/* Bottom Metadata Row */}
            <div className="pt-2 border-t border-[#e8e8e4] flex items-center justify-between text-[11px] font-mono-num text-[#6b6b66]">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#1f3dff]" />
                DPDP 2023 Encrypted
              </span>
              <span className="font-bold text-[#141414]">CASE #DS-2026</span>
            </div>
          </div>
        </div>

        {/* Floating Satellite Pills (Desktop) */}
        <div
          className="hidden sm:flex items-center gap-2 absolute -bottom-5 -left-4 px-3.5 py-2 rounded-full ink-pill -rotate-2 animate-float-slow"
          style={{ transform: 'translateZ(30px)' }}
        >
          <PhoneOff className="w-3.5 h-3.5 text-[#1f3dff]" />
          <span className="text-[11px] font-bold text-[#141414]">8 AM – 7 PM RBI Rule</span>
        </div>

        <div
          className="hidden sm:flex items-center gap-2 absolute -bottom-5 -right-4 px-3.5 py-2 rounded-full bg-[#AADF37] border-2 border-[#141414] shadow-[0_4px_0_#141414] rotate-2 animate-float-slow"
          style={{ transform: 'translateZ(35px)', animationDelay: '1.2s' }}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#141414]" />
          <span className="text-[11px] font-bold text-[#141414]">100% Free Tools</span>
        </div>
      </motion.div>
    </div>
  );
};
