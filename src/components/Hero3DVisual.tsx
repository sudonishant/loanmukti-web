import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, AlertTriangle, Lock, Sparkles, PhoneOff } from 'lucide-react';
import { LeftProblemCartoon2D } from './Hero2DCartoon';

export const Hero3DVisual: React.FC = () => {
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [settled, setSettled] = useState(true);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setRotate({ x: -y * 14, y: x * 18 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      className="relative w-full max-w-xl mx-auto perspective-1200 select-none py-4"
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
        {/* Deckerj Halden-Style Clean Light Dashboard Card */}
        <div className="ink-card p-5 sm:p-7">
          {/* Top Row */}
          <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-[#e8e8e4]">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 border-[#141414] ${
                  settled ? 'bg-[#AADF37] text-[#141414]' : 'bg-[#ffd0e1] text-[#141414]'
                }`}
              >
                {settled ? <ShieldCheck className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
              </div>
              <div className="text-left">
                <p className="text-[11px] font-mono-num uppercase tracking-wider text-[#6b6b66] font-semibold">
                  Debt Relief Counsel · Legal Shield
                </p>
                <p className="text-sm font-bold text-[#141414]">
                  {settled ? 'OTS Approved · NOC Ready' : 'High Recovery Stress'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSettled((s) => !s)}
              className="btn-3d-light px-3.5 py-1.5 text-xs cursor-pointer"
            >
              {settled ? 'View Before' : 'Simulate Relief'}
            </button>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-5">
            <div className="rounded-2xl bg-[#f5f5f3] border border-[#e8e8e4] p-3.5 sm:p-4 text-left">
              <p className="text-[11px] font-mono-num text-[#6b6b66] mb-1">TOTAL DEBT</p>
              <p className="text-lg sm:text-2xl font-bold font-mono-num text-[#141414]">
                ₹12,40,000
              </p>
              <p className="text-[11px] text-[#6b6b66] mt-1">3 Cards · 2 Personal</p>
            </div>
            <div className="rounded-2xl bg-[#eef1ff] border border-[#1f3dff]/20 p-3.5 sm:p-4 text-left">
              <p className="text-[11px] font-mono-num text-[#1f3dff] font-semibold mb-1">
                {settled ? 'OTS TARGET' : 'MONTHLY EMI'}
              </p>
              <p
                className={`text-lg sm:text-2xl font-bold font-mono-num ${
                  settled ? 'text-[#1f3dff]' : 'text-[#e5484d]'
                }`}
              >
                {settled ? '₹5,58,000' : '₹54,200/mo'}
              </p>
              <p className="text-[11px] text-[#6b6b66] mt-1">
                {settled ? 'Est. 55% Relief*' : '3 Missed · Escalated'}
              </p>
            </div>
          </div>

          {/* Status Strip */}
          <div className="rounded-2xl bg-[#fafaf9] border border-[#e8e8e4] p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-left">
              {settled ? (
                <CheckCircle2 className="w-4 h-4 text-[#1aa451] shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-[#e5484d] shrink-0" />
              )}
              <span className="text-xs font-semibold text-[#141414]">
                {settled
                  ? 'Harassment Shield Active · RBI 2026'
                  : '18+ Recovery Calls/Day · Notice Risk'}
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

          {/* Bottom Bar */}
          <div className="mt-4 pt-3.5 border-t border-[#e8e8e4] flex items-center justify-between text-[11px] font-mono-num text-[#6b6b66]">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#1f3dff]" />
              DPDP 2023 Encrypted
            </span>
            <span>CASE #LM-2026</span>
          </div>
        </div>

        {/* Floating Satellite Pills (Desktop) */}
        <div
          className="hidden sm:flex items-center gap-2 absolute -bottom-4 -left-4 px-3.5 py-2 rounded-full ink-pill -rotate-2 animate-float-slow"
          style={{ transform: 'translateZ(30px)' }}
        >
          <PhoneOff className="w-3.5 h-3.5 text-[#1f3dff]" />
          <span className="text-[11px] font-bold text-[#141414]">8 AM – 7 PM RBI Rule</span>
        </div>

        <div
          className="hidden sm:flex items-center gap-2 absolute -bottom-4 -right-4 px-3.5 py-2 rounded-full bg-[#AADF37] border-2 border-[#141414] shadow-[0_4px_0_#141414] rotate-2 animate-float-slow"
          style={{ transform: 'translateZ(35px)', animationDelay: '1.2s' }}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#141414]" />
          <span className="text-[11px] font-bold text-[#141414]">100% Free Tools</span>
        </div>
      </motion.div>
    </div>
  );
};
