import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowUp,
  ArrowUpRight,
  Check,
  MessageCircle,
  Home,
  Wrench,
  Scale,
  LayoutDashboard,
  Heart,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userEmail: string | null;
  userRole?: 'user' | 'admin' | null;
}

export const Layout: React.FC<LayoutProps> = ({ children, userEmail, userRole }) => {
  const { pathname } = useLocation();
  const [copied, setCopied] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Plans' },
    { to: '/tools', label: 'Tools' },
    { to: '/rights', label: 'Rights' },
    { to: userRole === 'admin' ? '/admin' : '/portal', label: userRole === 'admin' ? 'Admin' : userEmail ? 'Portal' : 'OTP Login' },
  ];

  const mobileDockLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/tools', label: 'Tools', icon: Wrench },
    { to: '/rights', label: 'Rights', icon: Scale },
    { to: '/portal', label: 'Portal', icon: LayoutDashboard },
  ];

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('help@loanmukti.in');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141414] pb-16 lg:pb-0">
      {/* Deckerj-Style Floating 3-Column Pill Header */}
      <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left Tilted Brand Pill with Uploaded LM Logo */}
          <Link
            to="/"
            className="pointer-events-auto ink-pill -rotate-3 hover:rotate-0 h-12 pl-2 pr-4 rounded-full inline-flex items-center gap-2 shrink-0"
          >
            <img
              src="/logo.jpg"
              alt="LoanMukti Logo"
              className="w-8 h-8 rounded-full object-contain bg-white border border-[#141414]/20"
            />
            <span className="font-display font-extrabold text-lg tracking-tight text-[#141414]">
              LoanMukti
            </span>
          </Link>

          {/* Center Floating Nav Pill (PC / Tablet) */}
          <nav
            aria-label="Primary Navigation"
            className="pointer-events-auto hidden md:flex items-center gap-1 ink-pill h-12 px-1.5 rounded-full"
          >
            {navLinks.map((link) => {
              const active =
                pathname === link.to || (link.to === '/portal' && pathname === '/login');
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                    active
                      ? 'bg-[#141414] text-white'
                      : 'text-[#141414]/80 hover:text-[#141414] hover:bg-[#f2f2f0]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Tilted Email / Copy Pill */}
          <div className="pointer-events-auto ink-pill rotate-3 hover:rotate-0 h-12 pl-4 pr-1.5 rounded-full inline-flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-[#141414]">
              help@loanmukti.in
            </span>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`h-9 px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                copied
                  ? 'bg-[#1aa451] text-white shadow-[0_3px_0_#11823c]'
                  : 'btn-3d-blue'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" /> Copied
                </>
              ) : (
                <>
                  <span className="sm:hidden">Copy email</span>
                  <span className="hidden sm:inline">Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 pt-20">{children}</main>

      {/* Deckerj-Style Cobalt-Blue Rounded-Top Footer */}
      <footer className="bg-[#1f3dff] text-white rounded-t-[34px] sm:rounded-t-[44px] pt-14 sm:pt-20 pb-10 px-4 sm:px-6 lg:px-8 mt-10 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          {/* Top Grid: Statement Left + Tilted Status/SLA Cards Right */}
          <div className="grid lg:grid-cols-12 gap-10 items-start pb-12 border-b border-white/20">
            <div className="lg:col-span-5 space-y-4">
              <p className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white">
                Pan-India legal shield.{' '}
                <span className="text-white/65">
                  Helping borrowers across Bengaluru, Mumbai, Delhi &amp; Tier-2 cities.
                </span>
              </p>
              <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-md">
                Structured One-Time Settlement (OTS), RBI Ombudsman escalation, and zero-knowledge browser tools built under DPDP Act 2023.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                {/* Highlighted Lime Card with Pink Tag */}
                <div className="relative bg-[#AADF37] text-[#141414] border-2 border-[#141414] shadow-[0_4px_0_#141414] rounded-2xl p-3.5 -rotate-2">
                  <span className="absolute -top-3 right-2 bg-[#EF2583] text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#141414] rotate-3">
                    home base
                  </span>
                  <p className="text-[11px] font-mono-num uppercase font-bold opacity-75">RBI Window</p>
                  <p className="text-lg font-mono-num font-extrabold mt-1">08:00–19:00</p>
                  <span className="inline-block mt-2 text-[10px] font-semibold bg-white/80 px-2 py-0.5 rounded-full">
                    🛡️ active shield
                  </span>
                </div>

                <div className="bg-white text-[#141414] border-2 border-[#141414] shadow-[0_4px_0_#141414] rounded-2xl p-3.5 rotate-1">
                  <p className="text-[11px] font-mono-num uppercase font-bold text-[#6b6b66]">Action SLA</p>
                  <p className="text-lg font-mono-num font-extrabold mt-1">24–48 hrs</p>
                  <span className="inline-block mt-2 text-[10px] font-semibold bg-[#f2f2f0] px-2 py-0.5 rounded-full">
                    ⚡ notice draft
                  </span>
                </div>

                <div className="bg-white text-[#141414] border-2 border-[#141414] shadow-[0_4px_0_#141414] rounded-2xl p-3.5 -rotate-1">
                  <p className="text-[11px] font-mono-num uppercase font-bold text-[#6b6b66]">Est. OTS</p>
                  <p className="text-lg font-mono-num font-extrabold mt-1">35–55%</p>
                  <span className="inline-block mt-2 text-[10px] font-semibold bg-[#f2f2f0] px-2 py-0.5 rounded-full">
                    📄 written NOC
                  </span>
                </div>

                <div className="bg-white text-[#141414] border-2 border-[#141414] shadow-[0_4px_0_#141414] rounded-2xl p-3.5 rotate-2">
                  <p className="text-[11px] font-mono-num uppercase font-bold text-[#6b6b66]">Privacy</p>
                  <p className="text-lg font-mono-num font-extrabold mt-1">DPDP 2023</p>
                  <span className="inline-block mt-2 text-[10px] font-semibold bg-[#f2f2f0] px-2 py-0.5 rounded-full">
                    🔒 PAN masked
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 bg-[#AADF37] text-[#141414] border-2 border-[#141414] shadow-[0_3px_0_#141414] rounded-full px-3.5 py-1 text-[11px] font-bold -rotate-1">
                <span>✦ everyone protected · free tools live 24/7</span>
              </div>
            </div>
          </div>

          {/* Tilted Link Pills + Back to Top */}
          <div className="py-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {[
                { label: 'Services & Plans', to: '/services', rot: '-rotate-2' },
                { label: 'Free Tools', to: '/tools', rot: 'rotate-1' },
                { label: 'RBI Rights Forum', to: '/rights', rot: '-rotate-1' },
                { label: 'User Portal', to: '/portal', rot: 'rotate-2' },
                { label: 'Admin Portal', to: '/admin', rot: '-rotate-1' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`ink-pill ${item.rot} hover:rotate-0 px-4 py-2 rounded-full text-xs font-bold text-[#141414] inline-flex items-center gap-1`}
                >
                  {item.label} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="btn-3d-light px-5 py-2.5 text-xs cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" /> Back to top
            </button>
          </div>

          {/* Oversized Interactive Footer Wordmark */}
          <div className="py-4 sm:py-6 select-none">
            <div className="font-display font-extrabold text-[17vw] sm:text-[13vw] lg:text-[13.5rem] leading-[0.88] tracking-[-0.06em] text-white flex justify-center sm:justify-start flex-wrap">
              {'LoanMukti'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="inline-block transition-all duration-200 hover:text-[#AADF37] hover:-translate-y-2 hover:rotate-3 cursor-default"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>

          {/* Regulatory Disclaimer + Colophon */}
          <div className="pt-6 border-t border-white/20 space-y-3 text-xs text-white/75">
            <p className="leading-relaxed">
              <strong className="text-white">Regulatory Disclaimer:</strong> LoanMukti is an independent debt resolution and legal-tech consultancy. We are not a bank, NBFC, or RBI-registered lending institution, and we do not provide loans. One-Time Settlement (OTS) negatively impacts your credit/CIBIL score.
            </p>
            <p className="font-mono-num text-[11px] font-bold text-[#AADF37]">
              Author &amp; Managed by: Paras Kumar
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num text-[11px] text-white/80">
              <span>© {new Date().getFullYear()} LoanMukti</span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#EF2583] fill-[#EF2583] animate-pulse" />
                Built for Indian borrowers · RBI 2026 aligned
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp Pill (Left Corner — Zero Overlap) */}
      <a
        href="https://wa.me/919876543210?text=Hello%20LoanMukti%2C%20I%20need%20confidential%20help%20with%20loan%20settlement%20and%20recovery%20harassment."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="hidden lg:inline-flex fixed bottom-5 left-5 z-40 ink-pill -rotate-2 hover:rotate-0 items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-[#141414]"
      >
        <MessageCircle className="w-4 h-4 text-[#1aa451]" />
        WhatsApp Help
      </a>

      {/* Dedicated Mobile Bottom App Navigation Dock (Phones Only) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t-2 border-[#141414] px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {mobileDockLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#1f3dff] text-white shadow-sm'
                    : 'text-[#6b6b66] hover:text-[#141414]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
