import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PhoneOff, ShieldCheck } from 'lucide-react';

interface LeftProblemCartoonProps {
  protectedMode: boolean;
}

/**
 * Seamless background-integrated 2D illustrated human character on the left of the Legal Shield.
 * Blends directly into the white canvas without heavy borders and reacts to Shield state.
 */
export const LeftProblemCartoon2D: React.FC<LeftProblemCartoonProps> = ({ protectedMode }) => {
  return (
    <div className="relative w-52 select-none pointer-events-none">
      {/* Subtle floating status text in background */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="flex items-center justify-center mb-1"
      >
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-num font-semibold border ${
            protectedMode
              ? 'bg-[#e9f8d0]/85 border-[#1aa451]/30 text-[#141414]'
              : 'bg-[#ffd0e1]/80 border-[#e5484d]/30 text-[#141414]'
          }`}
        >
          {protectedMode ? (
            <>
              <PhoneOff className="w-3 h-3 text-[#1f3dff]" /> Recovery Calls Blocked
            </>
          ) : (
            <>Calls · High EMI · Legal Notice</>
          )}
        </span>
      </motion.div>

      {/* Borderless Illustrated Human Character blending on White Background */}
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
        className="relative"
      >
        <svg viewBox="0 0 220 210" className="w-full h-auto drop-shadow-sm" aria-hidden="true">
          <defs>
            <radialGradient id="leftCharGlow" cx="50%" cy="55%" r="48%">
              <stop offset="0%" stopColor={protectedMode ? '#dfe3ff' : '#ffe3d3'} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="shieldDomeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1f3dff" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#AADF37" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Soft ambient halo blending into white background */}
          <circle cx="110" cy="112" r="88" fill="url(#leftCharGlow)" />

          {/* Protective translucent Legal Shield dome around character */}
          {protectedMode && (
            <motion.g
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
            >
              <path
                d="M28 118 C28 48, 192 48, 192 118"
                fill="url(#shieldDomeGrad)"
                stroke="#1f3dff"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <circle cx="110" cy="40" r="11" fill="#AADF37" stroke="#141414" strokeWidth="2" />
              <path
                d="M105 40 L108.5 43.5 L115 36.5"
                fill="none"
                stroke="#141414"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          )}

          {/* Soft ground shadow */}
          <ellipse cx="110" cy="192" rx="52" ry="7" fill="#141414" opacity="0.08" />

          {/* Torso & Blazer/Shirt (proportioned human silhouette) */}
          <path
            d="M66 190 L70 134 C72 120, 88 114, 110 114 C132 114, 148 120, 150 134 L154 190 Z"
            fill={protectedMode ? '#1f3dff' : '#4a4a46'}
            stroke="#141414"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* White undershirt V-neck */}
          <path d="M95 115 L110 142 L125 115" fill="#ffffff" stroke="#141414" strokeWidth="2" strokeLinejoin="round" />

          {/* Neck */}
          <path d="M100 100 L100 118 C104 123, 116 123, 120 118 L120 100 Z" fill="#f3c5a2" stroke="#141414" strokeWidth="2.2" />

          {/* Ears */}
          <circle cx="81" cy="83" r="6" fill="#f3c5a2" stroke="#141414" strokeWidth="2.2" />
          <circle cx="139" cy="83" r="6" fill="#f3c5a2" stroke="#141414" strokeWidth="2.2" />

          {/* Head (proportioned oval) */}
          <path
            d="M84 72 C84 52, 136 52, 136 72 L135 88 C134 103, 122 111, 110 111 C98 111, 86 103, 85 88 Z"
            fill="#f7cfb0"
            stroke="#141414"
            strokeWidth="2.4"
          />

          {/* Natural styled hair */}
          <path
            d="M82 76 C80 54, 96 42, 113 44 C129 45, 140 56, 138 76 C134 65, 125 60, 112 60 C98 60, 88 64, 82 76 Z"
            fill="#1f1e1c"
            stroke="#141414"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Eyebrows & Blinking Eyes */}
          {protectedMode ? (
            <>
              <path d="M92 73 Q98 70 103 73" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
              <path d="M117 73 Q122 70 128 73" fill="none" stroke="#141414" strokeWidth="2" strokeLinecap="round" />
              <motion.g
                animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{ repeat: Infinity, duration: 4.2, times: [0, 0.9, 0.94, 0.98, 1] }}
                style={{ originY: '81px' }}
              >
                <ellipse cx="98" cy="81" rx="3" ry="3.5" fill="#141414" />
                <ellipse cx="122" cy="81" rx="3" ry="3.5" fill="#141414" />
                <circle cx="99" cy="80" r="1" fill="#ffffff" />
                <circle cx="123" cy="80" r="1" fill="#ffffff" />
              </motion.g>
              {/* Nose & Relaxed Smile */}
              <path d="M110 82 L108 90 L112 91" fill="none" stroke="#c88d68" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M101 97 Q110 104 119 97" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Furrowed worried brows */}
              <path d="M91 75 Q98 71 104 76" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M116 76 Q122 71 129 75" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="98" cy="82" r="2.8" fill="#141414" />
              <circle cx="122" cy="82" r="2.8" fill="#141414" />
              <path d="M110 83 L108 90 L112 91" fill="none" stroke="#c88d68" strokeWidth="1.8" strokeLinecap="round" />
              {/* Tense mouth */}
              <path d="M101 99 Q110 94 119 99" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
              {/* Sweat drop */}
              <path d="M140 72 C143 77, 143 81, 140 83 C137 81, 137 77, 140 72 Z" fill="#60a5fa" stroke="#141414" strokeWidth="1.5" />
            </>
          )}

          {/* Left Arm holding Notice / NOC Folder */}
          <motion.g
            animate={protectedMode ? { rotate: [0, 2, 0] } : { rotate: [-3, 3, -3] }}
            transition={{ repeat: Infinity, duration: protectedMode ? 3 : 0.6 }}
            style={{ originX: '72px', originY: '136px' }}
          >
            <path d="M70 134 L48 156 L58 164 L78 148" fill={protectedMode ? '#1f3dff' : '#4a4a46'} stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
            <circle cx="51" cy="158" r="6" fill="#f7cfb0" stroke="#141414" strokeWidth="2" />
            <rect
              x="22"
              y="128"
              width="32"
              height="40"
              rx="4"
              fill={protectedMode ? '#AADF37' : '#ffffff'}
              stroke="#141414"
              strokeWidth="2.2"
              transform="rotate(-8 38 148)"
            />
            <text x="38" y="148" textAnchor="middle" fontSize="9" fontWeight="800" fill="#141414" transform="rotate(-8 38 148)">
              {protectedMode ? 'NOC' : 'DUE'}
            </text>
            <line x1="29" y1="156" x2="47" y2="154" stroke="#141414" strokeWidth="1.8" />
          </motion.g>

          {/* Right Arm holding Smartphone */}
          <motion.g
            animate={protectedMode ? { y: [0, -2, 0] } : { x: [-2, 2, -2], rotate: [-4, 4, -4] }}
            transition={{ repeat: Infinity, duration: protectedMode ? 3.2 : 0.25 }}
            style={{ originX: '150px', originY: '136px' }}
          >
            <path d="M150 134 L170 154 L161 163 L142 148" fill={protectedMode ? '#1f3dff' : '#4a4a46'} stroke="#141414" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="163" y="122" width="20" height="34" rx="4" fill="#141414" />
            <rect x="166" y="126" width="14" height="24" rx="2" fill={protectedMode ? '#AADF37' : '#ffd0e1'} />
            <circle cx="171" cy="154" r="6" fill="#f7cfb0" stroke="#141414" strokeWidth="2" />
          </motion.g>

          {/* Animated Ringing Waves in Unprotected Stress Mode */}
          {!protectedMode && (
            <motion.g
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.95, 1.08, 0.95] }}
              transition={{ repeat: Infinity, duration: 1 }}
              style={{ originX: '185px', originY: '122px' }}
            >
              <path d="M188 118 Q195 112 192 104" fill="none" stroke="#e5484d" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M194 123 Q204 114 199 101" fill="none" stroke="#e5484d" strokeWidth="2" strokeLinecap="round" />
            </motion.g>
          )}
        </svg>
      </motion.div>
    </div>
  );
};

/**
 * Seamless background-integrated 2D human character story directly below the Legal Shield card.
 * Blends openly onto the hero white canvas (no heavy card frame) showing:
 * Harassment Calls/Notices -> Debt Relief Counsel Legal Advocate with RBI Shield -> Peaceful Relieved Borrower.
 */
export const BelowShieldCartoonScene: React.FC = () => {
  const [shieldActive, setShieldActive] = useState(true);

  return (
    <div className="max-w-3xl mx-auto pt-2 pb-1 relative select-none">
      {/* Subtle floating header + interactive mode toggle */}
      <div className="flex items-center justify-between gap-2 px-2 mb-1">
        <span className="text-[11px] font-mono-num text-[#6b6b66] font-semibold flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#1f3dff]" />
          {shieldActive ? 'RBI Shield Active · Advisor intercepts recovery harassment' : 'Stress Mode · Without Legal Representation'}
        </span>
        <button
          type="button"
          onClick={() => setShieldActive((s) => !s)}
          className="px-3 py-1 rounded-full border border-[#141414]/25 bg-[#fafaf9] hover:border-[#141414] text-[11px] font-bold text-[#141414] transition cursor-pointer"
        >
          {shieldActive ? 'Preview Stress' : 'Activate Shield'}
        </button>
      </div>

      {/* Seamless Open-Canvas SVG Scene (Blends right into the White Background) */}
      <div className="relative overflow-hidden">
        <svg viewBox="0 0 760 215" className="w-full h-auto" aria-hidden="true">
          <defs>
            <radialGradient id="stageGlowCenter" cx="50%" cy="55%" r="48%">
              <stop offset="0%" stopColor="#eef1ff" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="stageGlowRight" cx="50%" cy="55%" r="46%">
              <stop offset="0%" stopColor={shieldActive ? '#e9f8d0' : '#ffd0e1'} stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft Ground Shadows blending cleanly into Hero background */}
          <circle cx="380" cy="112" r="115" fill="url(#stageGlowCenter)" />
          <circle cx="605" cy="115" r="100" fill="url(#stageGlowRight)" />
          <ellipse cx="145" cy="196" rx="70" ry="8" fill="#141414" opacity="0.06" />
          <ellipse cx="380" cy="196" rx="85" ry="9" fill="#141414" opacity="0.08" />
          <ellipse cx="605" cy="196" rx="75" ry="8" fill="#141414" opacity="0.07" />

          {/* LEFT GROUP: Flying Harassment Calls / Penalty / Legal Threats */}
          <motion.g
            animate={
              shieldActive
                ? { x: [0, 88, 72], y: [0, -18, 8], opacity: [0.95, 1, 0] }
                : { x: [0, 290], y: [0, 6], opacity: [0.9, 1] }
            }
            transition={{ repeat: Infinity, duration: 2.3, ease: 'easeOut' }}
          >
            <rect x="34" y="48" width="116" height="30" rx="15" fill="#ffd0e1" stroke="#141414" strokeWidth="2" />
            <text x="92" y="67" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141414">
              📞 Pay By 5 PM!
            </text>
          </motion.g>

          <motion.g
            animate={
              shieldActive
                ? { x: [0, 96, 80], y: [0, 14, -6], opacity: [0.95, 1, 0] }
                : { x: [0, 300], y: [0, -6], opacity: [0.9, 1] }
            }
            transition={{ repeat: Infinity, duration: 2.6, delay: 0.65, ease: 'easeOut' }}
          >
            <rect x="26" y="102" width="124" height="30" rx="15" fill="#ffe3d3" stroke="#141414" strokeWidth="2" />
            <text x="88" y="121" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141414">
              ⚠ +36% Late Fee
            </text>
          </motion.g>

          <motion.g
            animate={
              shieldActive
                ? { x: [0, 90, 74], y: [0, -10, 10], opacity: [0.95, 1, 0] }
                : { x: [0, 295], opacity: [0.9, 1] }
            }
            transition={{ repeat: Infinity, duration: 2.5, delay: 1.3, ease: 'easeOut' }}
          >
            <rect x="42" y="150" width="112" height="28" rx="14" fill="#f5f5f3" stroke="#141414" strokeWidth="2" />
            <text x="98" y="168" textAnchor="middle" fontSize="11" fontWeight="700" fill="#141414">
              📩 Agent Threat
            </text>
          </motion.g>

          {/* CENTER: 2D Illustrated Debt Relief Counsel Legal Advocate Holding RBI Shield */}
          <motion.g
            animate={shieldActive ? { y: [0, -4, 0], opacity: 1 } : { opacity: 0.25, y: 6 }}
            transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut' }}
          >
            {/* Advocate Suit Coat */}
            <path
              d="M332 195 L338 122 C341 107, 358 100, 380 100 C402 100, 419 107, 422 122 L428 195 Z"
              fill="#141414"
              stroke="#141414"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            {/* Crisp Shirt + Cobalt Tie */}
            <path d="M364 102 L380 138 L396 102" fill="#ffffff" stroke="#141414" strokeWidth="2" />
            <polygon points="380,108 374,132 380,145 386,132" fill="#1f3dff" />

            {/* Neck & Ears */}
            <rect x="371" y="88" width="18" height="16" rx="6" fill="#edc09b" stroke="#141414" strokeWidth="2" />
            <circle cx="355" cy="70" r="5" fill="#edc09b" stroke="#141414" strokeWidth="2" />
            <circle cx="405" cy="70" r="5" fill="#edc09b" stroke="#141414" strokeWidth="2" />

            {/* Advocate Head */}
            <path
              d="M357 59 C357 41, 403 41, 403 59 L402 76 C401 90, 391 96, 380 96 C369 96, 359 90, 358 76 Z"
              fill="#f3c8a4"
              stroke="#141414"
              strokeWidth="2.4"
            />
            {/* Neat Side-Part Hair */}
            <path
              d="M355 64 C354 41, 370 33, 383 35 C398 36, 406 46, 404 64 C398 52, 372 49, 355 64 Z"
              fill="#141414"
            />
            {/* Legal Glasses */}
            <rect x="363" y="63" width="13" height="9" rx="3" fill="#ffffff" fillOpacity="0.65" stroke="#141414" strokeWidth="2" />
            <rect x="384" y="63" width="13" height="9" rx="3" fill="#ffffff" fillOpacity="0.65" stroke="#141414" strokeWidth="2" />
            <line x1="376" y1="67" x2="384" y2="67" stroke="#141414" strokeWidth="2" />
            <circle cx="369.5" cy="67.5" r="2" fill="#141414" />
            <circle cx="390.5" cy="67.5" r="2" fill="#141414" />
            {/* Confident smile */}
            <path d="M372 82 Q380 87 388 82" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />

            {/* Advocate Extended Arm holding Translucent RBI Shield */}
            <path d="M338 124 L298 134 L302 146 L340 138" fill="#141414" stroke="#141414" strokeWidth="2" />

            {/* Big Interactive 2D RBI Legal Shield Barrier */}
            {shieldActive && (
              <motion.g
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                style={{ originX: '286px', originY: '115px' }}
              >
                {/* Glow ring */}
                <path
                  d="M250 62 L286 50 L322 62 L318 124 C314 152, 286 168, 286 168 C286 168, 258 152, 254 124 Z"
                  fill="#AADF37"
                  stroke="#141414"
                  strokeWidth="3"
                />
                <path
                  d="M260 70 L286 60 L312 70 L309 120 C306 142, 286 155, 286 155 C286 155, 266 142, 263 120 Z"
                  fill="#ffffff"
                  fillOpacity="0.35"
                />
                <text x="286" y="102" textAnchor="middle" fontSize="10" fontWeight="900" fill="#141414">
                  RBI
                </text>
                <text x="286" y="116" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1f3dff">
                  SHIELD
                </text>
                <path
                  d="M276 130 L283 137 L298 122"
                  fill="none"
                  stroke="#141414"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.g>
            )}
          </motion.g>

          {/* RIGHT: Relieved / Protected Human Borrower Holding Written NOC */}
          <motion.g
            animate={shieldActive ? { y: [0, -3.5, 0] } : { x: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: shieldActive ? 3.8 : 0.35, ease: 'easeInOut' }}
          >
            {/* Casual Sweater / Collar Shirt */}
            <path
              d="M558 195 L564 124 C567 110, 584 103, 605 103 C626 103, 643 110, 646 124 L652 195 Z"
              fill={shieldActive ? '#1f3dff' : '#ffd0e1'}
              stroke="#141414"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M591 104 L605 124 L619 104" fill="#ffffff" stroke="#141414" strokeWidth="2" />

            {/* Neck & Ears */}
            <rect x="596" y="90" width="18" height="16" rx="6" fill="#f3c5a2" stroke="#141414" strokeWidth="2" />
            <circle cx="580" cy="72" r="5" fill="#f3c5a2" stroke="#141414" strokeWidth="2" />
            <circle cx="630" cy="72" r="5" fill="#f3c5a2" stroke="#141414" strokeWidth="2" />

            {/* Head */}
            <path
              d="M582 61 C582 43, 628 43, 628 61 L627 78 C626 92, 616 98, 605 98 C594 98, 584 92, 583 78 Z"
              fill="#f7cfb0"
              stroke="#141414"
              strokeWidth="2.4"
            />
            {/* Hair */}
            <path
              d="M580 65 C579 44, 594 35, 608 36 C622 37, 631 47, 629 65 C621 53, 591 53, 580 65 Z"
              fill="#1f1e1c"
            />

            {shieldActive ? (
              <>
                <circle cx="595" cy="69" r="2.6" fill="#141414" />
                <circle cx="615" cy="69" r="2.6" fill="#141414" />
                <path d="M596 83 Q605 90 614 83" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />

                {/* Hand holding Official NOC Certificate */}
                <path d="M645 128 L674 146 L666 156 L638 144" fill="#1f3dff" stroke="#141414" strokeWidth="2" />
                <rect x="658" y="102" width="66" height="48" rx="7" fill="#ffffff" stroke="#141414" strokeWidth="2.2" />
                <rect x="658" y="102" width="66" height="14" rx="5" fill="#AADF37" stroke="#141414" strokeWidth="2" />
                <text x="691" y="112" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#141414">
                  OTS · NOC
                </text>
                <text x="691" y="131" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1aa451">
                  ✓ CLOSED
                </text>
                <line x1="668" y1="140" x2="714" y2="140" stroke="#e8e8e4" strokeWidth="2.5" />
                <circle cx="668" cy="148" r="6" fill="#f7cfb0" stroke="#141414" strokeWidth="2" />
              </>
            ) : (
              <>
                <path d="M590 65 Q595 62 600 66" fill="none" stroke="#141414" strokeWidth="2" />
                <path d="M610 66 Q615 62 620 65" fill="none" stroke="#141414" strokeWidth="2" />
                <circle cx="595" cy="71" r="2.4" fill="#141414" />
                <circle cx="615" cy="71" r="2.4" fill="#141414" />
                <path d="M597 86 Q605 80 613 86" fill="none" stroke="#141414" strokeWidth="2.2" strokeLinecap="round" />
              </>
            )}
          </motion.g>
        </svg>
      </div>
    </div>
  );
};
