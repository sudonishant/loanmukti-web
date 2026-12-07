import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PhoneOff, ShieldCheck, FileWarning, Sparkles, IndianRupee } from 'lucide-react';

interface LeftProblemCartoonProps {
  protectedMode: boolean;
}

/**
 * Animated 2D cartoon borrower placed on the left of the "100% legal & confidential" note.
 * Reacts dynamically to the Legal Shield card's Protected vs Before toggle.
 */
export const LeftProblemCartoon2D: React.FC<LeftProblemCartoonProps> = ({ protectedMode }) => {
  return (
    <div className="relative w-44 select-none pointer-events-none">
      {/* Floating Problem Chips */}
      <motion.div
        animate={{ y: [0, -5, 0], rotate: [-4, 2, -4] }}
        transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-[#141414] text-[10px] font-mono-num font-bold shadow-[0_2px_0_#141414] mb-1.5 ${
          protectedMode ? 'bg-[#AADF37] text-[#141414]' : 'bg-[#ffd0e1] text-[#141414]'
        }`}
      >
        {protectedMode ? (
          <>
            <PhoneOff className="w-3 h-3 text-[#1f3dff]" /> Spam Calls Blocked
          </>
        ) : (
          <>
            <FileWarning className="w-3 h-3 text-[#e5484d]" /> Calls · EMI · Notice
          </>
        )}
      </motion.div>

      {/* 2D Cartoon Character Card */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
        className="relative bg-white border-2 border-[#141414] rounded-3xl p-3 shadow-[0_5px_0_#141414]"
      >
        <svg viewBox="0 0 180 155" className="w-full h-auto" aria-hidden="true">
          {/* Soft backdrop circle */}
          <circle cx="90" cy="88" r="56" fill={protectedMode ? '#eef1ff' : '#ffe3d3'} stroke="#141414" strokeWidth="2.5" />

          {/* Protective Shield Umbrella when Protected */}
          {protectedMode && (
            <motion.g
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            >
              <path
                d="M36 52 C48 22, 132 22, 144 52 L90 60 Z"
                fill="#AADF37"
                stroke="#141414"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M90 28 L90 58" stroke="#141414" strokeWidth="2.5" />
              <circle cx="90" cy="24" r="4" fill="#1f3dff" stroke="#141414" strokeWidth="2" />
            </motion.g>
          )}

          {/* Character Shoulders / Shirt */}
          <path
            d="M48 142 C50 112, 130 112, 132 142 Z"
            fill={protectedMode ? '#1f3dff' : '#f5f5f3'}
            stroke="#141414"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Collar */}
          <path d="M78 114 L90 128 L102 114" fill="#ffffff" stroke="#141414" strokeWidth="2.5" />

          {/* Head */}
          <circle cx="90" cy="82" r="28" fill="#ffd9b8" stroke="#141414" strokeWidth="3" />

          {/* Hair */}
          <path
            d="M62 78 C62 56, 118 54, 118 78 C110 66, 70 66, 62 78 Z"
            fill="#141414"
          />

          {/* Eyes */}
          {protectedMode ? (
            <>
              <circle cx="80" cy="82" r="3" fill="#141414" />
              <circle cx="100" cy="82" r="3" fill="#141414" />
              {/* Happy smile */}
              <path d="M81 93 Q90 101 99 93" fill="none" stroke="#141414" strokeWidth="2.8" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Stressed X/O eyes */}
              <path d="M76 79 L83 84 M83 79 L76 84" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M97 79 L104 84 M104 79 L97 84" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />
              {/* Wavy worried mouth */}
              <path d="M80 96 Q85 91 90 96 Q95 101 100 96" fill="none" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" />
              {/* Sweat drop */}
              <path d="M123 72 C127 78, 127 83, 123 85 C119 83, 119 78, 123 72 Z" fill="#60a5fa" stroke="#141414" strokeWidth="1.8" />
            </>
          )}

          {/* Left hand holding bills / phone */}
          <motion.g
            animate={protectedMode ? { rotate: [0, 4, 0] } : { rotate: [-6, 6, -6] }}
            transition={{ repeat: Infinity, duration: protectedMode ? 2.5 : 0.45 }}
            style={{ originX: '44px', originY: '122px' }}
          >
            <rect
              x="24"
              y="102"
              width="24"
              height="32"
              rx="6"
              fill={protectedMode ? '#AADF37' : '#ffd0e1'}
              stroke="#141414"
              strokeWidth="2.5"
            />
            <text x="36" y="122" textAnchor="middle" fontSize="11" fontWeight="900" fill="#141414">
              {protectedMode ? 'NOC' : 'EMI'}
            </text>
          </motion.g>

          {/* Right hand / phone ringing */}
          <motion.g
            animate={protectedMode ? { y: [0, -3, 0] } : { x: [-2, 2, -2], y: [0, -2, 0] }}
            transition={{ repeat: Infinity, duration: protectedMode ? 2.2 : 0.28 }}
          >
            <rect
              x="132"
              y="98"
              width="22"
              height="34"
              rx="5"
              fill={protectedMode ? '#ffffff' : '#e5484d'}
              stroke="#141414"
              strokeWidth="2.5"
            />
            <circle cx="143" cy="115" r="5" fill={protectedMode ? '#1aa451' : '#ffffff'} />
          </motion.g>
        </svg>

        <div className="mt-1 flex items-center justify-between text-[10px] font-mono-num font-bold px-1">
          <span className={protectedMode ? 'text-[#1aa451]' : 'text-[#e5484d]'}>
            {protectedMode ? '● SHIELD ON' : '● STRESSED'}
          </span>
          <span className="text-[#6b6b66]">RBI 2026</span>
        </div>
      </motion.div>
    </div>
  );
};

/**
 * Animated 2D cartoon strip placed directly below the Legal Shield card.
 * Depicts: Recovery Calls/EMI Attacks -> LoanMukti Shield Defender blocks them -> Peaceful Borrower + NOC.
 */
export const BelowShieldCartoonScene: React.FC = () => {
  const [shieldActive, setShieldActive] = useState(true);

  return (
    <div className="max-w-xl mx-auto pt-3">
      <div className="ink-card p-4 sm:p-5 bg-[#fafaf9] overflow-hidden relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono-num font-bold px-2.5 py-0.5 rounded-full bg-[#AADF37] border border-[#141414]">
              LIVE 2D SHIELD DEMO
            </span>
            <span className="text-xs font-bold text-[#141414]">
              {shieldActive ? 'Harassment Blocked · OTS In Progress' : 'Without Legal Shield'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShieldActive((s) => !s)}
            className="px-3 py-1 rounded-full border-2 border-[#141414] bg-white text-[11px] font-bold hover:bg-[#eef1ff] transition cursor-pointer"
          >
            {shieldActive ? 'Test Stress Mode' : 'Activate 2D Shield'}
          </button>
        </div>

        {/* Animated 2D Cartoon Stage */}
        <div className="relative bg-white border-2 border-[#141414] rounded-2xl p-3 sm:p-4 grid grid-cols-3 items-center gap-2 overflow-hidden">
          {/* LEFT: Incoming Problem Bubbles (Recovery Calls / Late Fees / Notices) */}
          <div className="flex flex-col items-start gap-2 relative z-10">
            <motion.div
              animate={
                shieldActive
                  ? { x: [0, 26, -4], y: [0, -10, 0], rotate: [0, -14, 0] }
                  : { x: [0, 38, 0], scale: [1, 1.08, 1] }
              }
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ffd0e1] border-2 border-[#141414] text-[10px] font-mono-num font-bold shadow-[0_2px_0_#141414]"
            >
              📞 Pay Today!
            </motion.div>

            <motion.div
              animate={
                shieldActive
                  ? { x: [0, 22, -2], y: [0, 8, 0], rotate: [0, 12, 0] }
                  : { x: [0, 36, 0] }
              }
              transition={{ repeat: Infinity, duration: 2.6, delay: 0.35, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#ffe3d3] border-2 border-[#141414] text-[10px] font-mono-num font-bold shadow-[0_2px_0_#141414]"
            >
              <IndianRupee className="w-3 h-3 text-[#e5484d]" /> +36% Penalty
            </motion.div>

            <motion.div
              animate={
                shieldActive
                  ? { x: [0, 20, -4], y: [0, -6, 0] }
                  : { x: [0, 32, 0] }
              }
              transition={{ repeat: Infinity, duration: 2.4, delay: 0.7, ease: 'easeInOut' }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f5f5f3] border-2 border-[#141414] text-[10px] font-mono-num font-bold shadow-[0_2px_0_#141414]"
            >
              📩 Demand Notice
            </motion.div>
          </div>

          {/* CENTER: 2D Cartoon LoanMukti Shield Advisor Character */}
          <div className="flex flex-col items-center justify-center relative z-10">
            <motion.div
              animate={shieldActive ? { y: [0, -5, 0], scale: [1, 1.04, 1] } : { opacity: 0.35, scale: 0.9 }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="w-24 sm:w-28"
            >
              <svg viewBox="0 0 140 130" className="w-full h-auto" aria-hidden="true">
                {/* Advisor Body */}
                <path d="M35 120 C38 86, 102 86, 105 120 Z" fill="#141414" />
                {/* Cobalt Tie */}
                <polygon points="70,88 64,108 70,118 76,108" fill="#1f3dff" stroke="#ffffff" strokeWidth="1.5" />
                {/* Advisor Head */}
                <circle cx="70" cy="60" r="21" fill="#ffd9b8" stroke="#141414" strokeWidth="3" />
                {/* Glasses */}
                <rect x="55" y="54" width="12" height="9" rx="3" fill="#ffffff" stroke="#141414" strokeWidth="2.2" />
                <rect x="73" y="54" width="12" height="9" rx="3" fill="#ffffff" stroke="#141414" strokeWidth="2.2" />
                <line x1="67" y1="58" x2="73" y2="58" stroke="#141414" strokeWidth="2" />
                {/* Hair */}
                <path d="M49 56 C52 36, 88 36, 91 56 C82 46, 58 46, 49 56 Z" fill="#141414" />
                {/* Confident Smile */}
                <path d="M63 70 Q70 76 77 70" fill="none" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />

                {/* Big 2D Shield Held on Left */}
                {shieldActive && (
                  <motion.g
                    animate={{ x: [-2, 2, -2] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <path
                      d="M14 48 L36 42 L58 48 L56 80 C54 96, 36 106, 36 106 C36 106, 18 96, 16 80 Z"
                      fill="#AADF37"
                      stroke="#141414"
                      strokeWidth="3"
                    />
                    <path
                      d="M27 72 L34 79 L46 64"
                      fill="none"
                      stroke="#141414"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.g>
                )}
              </svg>
            </motion.div>
            <span
              className={`mt-1 text-[10px] font-mono-num font-bold px-2 py-0.5 rounded-full border border-[#141414] inline-flex items-center gap-1 ${
                shieldActive ? 'bg-[#1f3dff] text-white' : 'bg-[#f2f2f0] text-[#6b6b66]'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              {shieldActive ? 'BLOCKED' : 'NO SHIELD'}
            </span>
          </div>

          {/* RIGHT: 2D Cartoon Borrower Character (Happy w/ NOC vs Worried) */}
          <div className="flex flex-col items-center justify-center relative z-10">
            <motion.div
              animate={shieldActive ? { y: [0, -4, 0] } : { x: [-2, 2, -2] }}
              transition={{ repeat: Infinity, duration: shieldActive ? 2.8 : 0.35 }}
              className="w-24 sm:w-28"
            >
              <svg viewBox="0 0 140 130" className="w-full h-auto" aria-hidden="true">
                <path
                  d="M36 120 C38 88, 102 88, 104 120 Z"
                  fill={shieldActive ? '#1f3dff' : '#ffd0e1'}
                  stroke="#141414"
                  strokeWidth="3"
                />
                <circle cx="70" cy="60" r="22" fill="#ffd9b8" stroke="#141414" strokeWidth="3" />
                <path d="M48 56 C50 36, 90 36, 92 56 C82 46, 58 46, 48 56 Z" fill="#141414" />

                {shieldActive ? (
                  <>
                    <circle cx="62" cy="59" r="2.6" fill="#141414" />
                    <circle cx="78" cy="59" r="2.6" fill="#141414" />
                    <path d="M62 70 Q70 77 78 70" fill="none" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" />
                    {/* Floating NOC Ticket */}
                    <rect x="88" y="68" width="38" height="24" rx="5" fill="#AADF37" stroke="#141414" strokeWidth="2.4" />
                    <text x="107" y="83" textAnchor="middle" fontSize="10" fontWeight="900" fill="#141414">
                      NOC ✓
                    </text>
                  </>
                ) : (
                  <>
                    <path d="M58 57 L64 62 M64 57 L58 62" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M76 57 L82 62 M82 57 L76 62" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M62 72 Q70 66 78 72" fill="none" stroke="#141414" strokeWidth="2.5" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </motion.div>
            <span className="mt-1 text-[10px] font-mono-num font-bold text-[#141414] inline-flex items-center gap-1">
              {shieldActive ? (
                <>
                  <Sparkles className="w-3 h-3 text-[#1f3dff]" /> Peace &amp; OTS
                </>
              ) : (
                'High Stress'
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
