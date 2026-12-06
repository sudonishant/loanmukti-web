import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, AlertTriangle, Lock, Sparkles, PhoneOff, Terminal } from 'lucide-react';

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
      className="relative w-full max-w-lg mx-auto perspective-1200 select-none py-4 lg:py-6"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Ambient Amber & Emerald Glow */}
      <div className="absolute -inset-6 bg-gradient-to-tr from-amber-400/20 via-emerald-500/10 to-transparent rounded-full blur-3xl animate-pulse-glow pointer-events-none" />

      <motion.div
        animate={{ rotateX: rotate.x, rotateY: rotate.y }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        className="relative preserve-3d"
      >
        {/* Main Deckerj-Style Dark Telemetry Card */}
        <div
          className={`relative rounded-3xl p-5 sm:p-7 border shadow-2xl transition-all duration-500 backdrop-blur-xl ${
            settled
              ? 'bg-gradient-to-br from-[#141418] via-[#0F0F13] to-[#09090B] border-white/15 shadow-black/80'
              : 'bg-gradient-to-br from-[#231012] via-[#170A0C] to-[#09090B] border-rose-500/35 shadow-black/80'
          }`}
        >
          {/* Window Chrome Bar */}
          <div className="flex items-center justify-between pb-4 mb-5 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-2 text-[11px] font-mono-num text-zinc-400 flex items-center gap-1.5">
                <Terminal className="w-3 h-3 text-amber-300" />
                shield-console.ts
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSettled((s) => !s)}
              className="text-[11px] font-mono-num font-semibold px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-amber-200 border border-white/15 transition cursor-pointer"
            >
              {settled ? 'simulate --before' : 'simulate --after'}
            </button>
          </div>

          {/* Status Header */}
          <div className="flex items-center gap-3 mb-5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
                settled
                  ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                  : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
              }`}
            >
              {settled ? <ShieldCheck className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
            </div>
            <div>
              <p className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-zinc-400">
                LoanMukti Legal Shield
              </p>
              <p className="text-sm font-bold text-white">
                {settled ? 'OTS Approved · NOC Issued' : 'High Recovery Stress'}
              </p>
            </div>
          </div>

          {/* Financial Telemetry Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-5">
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-4">
              <p className="text-[11px] font-mono-num text-zinc-400 mb-1">TOTAL DEBT</p>
              <p className="text-lg sm:text-2xl font-bold font-mono-num text-white">
                ₹12,40,000
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">3 Cards · 2 Personal</p>
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 sm:p-4">
              <p className="text-[11px] font-mono-num text-zinc-400 mb-1">
                {settled ? 'OTS TARGET' : 'MONTHLY EMI'}
              </p>
              <p
                className={`text-lg sm:text-2xl font-bold font-mono-num ${
                  settled ? 'text-amber-300' : 'text-rose-400'
                }`}
              >
                {settled ? '₹5,58,000' : '₹54,200/mo'}
              </p>
              <p className="text-[11px] text-zinc-400 mt-1">
                {settled ? 'Est. 55% Relief*' : '3 Missed · Escalated'}
              </p>
            </div>
          </div>

          {/* Status Bar */}
          <div className="rounded-2xl bg-black/50 border border-white/10 p-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {settled ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span className="text-xs text-zinc-200 font-medium">
                {settled
                  ? 'Harassment Shield Active · RBI Ready'
                  : '18+ Recovery Calls/Day · Notice Risk'}
              </span>
            </div>
            <span
              className={`text-[10px] font-mono-num font-bold px-2.5 py-1 rounded-full shrink-0 ${
                settled
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {settled ? 'PROTECTED' : 'AT RISK'}
            </span>
          </div>

          {/* Bottom Security Footer */}
          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono-num text-zinc-400">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-300" />
              DPDP 2023 Encrypted
            </span>
            <span className="text-zinc-300">CASE #LM-2026</span>
          </div>
        </div>

        {/* Floating Satellite Badge 1 (PC Only) */}
        <div
          className="hidden sm:flex items-center gap-2.5 absolute -top-5 -right-5 px-4 py-2.5 rounded-full bg-[#141418]/95 backdrop-blur-md border border-white/15 shadow-2xl animate-float-slow"
          style={{ transform: 'translateZ(45px)' }}
        >
          <PhoneOff className="w-4 h-4 text-amber-300" />
          <div className="text-left">
            <p className="text-[11px] font-bold text-white">8 AM – 7 PM RBI Rule</p>
            <p className="text-[10px] font-mono-num text-zinc-400">Anti-Harassment Active</p>
          </div>
        </div>

        {/* Floating Satellite Badge 2 (PC Only) */}
        <div
          className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-5 px-4 py-2.5 rounded-full bg-amber-300 border border-amber-200 shadow-2xl animate-float-slow"
          style={{ transform: 'translateZ(35px)', animationDelay: '1.5s' }}
        >
          <Sparkles className="w-4 h-4 text-zinc-950" />
          <div className="text-left">
            <p className="text-[11px] font-bold text-zinc-950">100% Free Tools</p>
            <p className="text-[10px] font-mono-num text-zinc-800">CIBIL Analyzer & RBI PDF</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
