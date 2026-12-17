import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, ShieldCheck, CheckCircle2, FileText, LogOut } from 'lucide-react';
import { isValidEmail } from '../lib/security';
import { isFirebaseConfigured } from '../lib/firebaseConfig';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const ClientPortalModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signedInUser, setSignedInUser] = useState<string | null>(null);

  const handleEmailSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!isValidEmail(email) || password.length < 6) {
      setAuthError('Please enter a valid email and a password (min 6 characters).');
      return;
    }
    setSignedInUser(email.trim());
  };

  const stages = [
    { label: 'Case Registered', done: true },
    { label: 'Documents Verified', done: true },
    { label: 'Harassment Shield Active', done: true },
    { label: 'Bank Negotiation (In Progress)', done: false, active: true },
    { label: 'OTS Settlement Letter', done: false },
    { label: 'NOC & Case Closed', done: false },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#110503]/75 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            className="relative w-full max-w-lg bg-[#FFFBF5] text-[#110503] rounded-[2rem] shadow-2xl border border-[#D5B98C] overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#5B170E] text-[#F6EFE2]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#E8E7B0]" />
                <span className="font-bold text-sm">Debt Relief Counsel Client Portal (Firebase Auth)</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              {!signedInUser ? (
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-[#110503]">Sign in with Email</h3>
                    <p className="text-xs text-[#675440] mt-1">
                      Track your live case timeline, settlement savings planner, and document locker.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#675440] mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#BD9567] absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#675440] mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#BD9567] absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#D5B98C] bg-[#F6EFE2]/40 text-sm focus:ring-2 focus:ring-[#5B170E] outline-none"
                      />
                    </div>
                  </div>

                  {authError && <p className="text-xs text-[#A54E2D] font-medium">{authError}</p>}

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#5B170E] hover:bg-[#3D100A] text-[#F6EFE2] font-bold text-sm transition cursor-pointer"
                  >
                    Sign In with Email
                  </button>

                  <p className="text-[11px] text-center text-[#675440]">
                    Firebase Status: {isFirebaseConfigured ? 'Connected (Live)' : 'Preview Mode — Add .env.local keys to go live'}
                  </p>
                </form>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-[#D5B98C] pb-3">
                    <div>
                      <p className="text-xs text-[#675440]">Signed in as</p>
                      <p className="text-sm font-bold text-[#110503]">{signedInUser}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSignedInUser(null)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#675440] hover:text-[#5B170E] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#A54E2D] mb-3">
                      Live Case Timeline · #LM-2026-842
                    </p>
                    <div className="space-y-2.5">
                      {stages.map((s, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              s.done
                                ? 'text-[#5B170E]'
                                : s.active
                                ? 'text-[#A54E2D]'
                                : 'text-[#D5B98C]'
                            }`}
                          />
                          <span
                            className={
                              s.done
                                ? 'text-[#110503] font-medium'
                                : s.active
                                ? 'text-[#5B170E] font-bold'
                                : 'text-[#675440]/60'
                            }
                          >
                            {s.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#F6EFE2] border border-[#D5B98C] p-4 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-[#5B170E]" />
                      <div>
                        <p className="text-xs font-bold text-[#110503]">Document Locker</p>
                        <p className="text-[11px] text-[#675440]">CIBIL_Summary.pdf · RBI_Notice_Draft.pdf</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono-num font-bold text-[#5B170E] bg-[#E8E7B0] px-2.5 py-1 rounded-full">
                      ENCRYPTED
                    </span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
