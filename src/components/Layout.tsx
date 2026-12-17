import React, { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  MessageCircle,
  Home,
  Wrench,
  Scale,
  LayoutDashboard,
  Heart,
  LogIn,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';
import type { AuthSession } from '../lib/session';
import { trackEvent } from '../lib/analytics';

interface LayoutProps {
  children: React.ReactNode;
  session: AuthSession | null;
  adminSession: AuthSession | null;
}

export const Layout: React.FC<LayoutProps> = ({ children, session, adminSession }) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tapCountRef = useRef(0);
  const lastTapRef = useRef(0);
  const isPortalOrAdminRoute =
    pathname.startsWith('/admin') || pathname.startsWith('/portal') || pathname.startsWith('/login');

  const handleBrandTap = (e: React.MouseEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastTapRef.current > 2500) {
      tapCountRef.current = 1;
      if (pathname !== '/') {
        navigate('/');
      }
    } else {
      tapCountRef.current += 1;
    }
    lastTapRef.current = now;

    if (tapCountRef.current >= 10) {
      tapCountRef.current = 0;
      navigate('/admin');
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Plans' },
    { to: '/tools', label: 'Tools' },
    { to: '/rights', label: 'Rights' },
  ];

  const mobileDockLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/tools', label: 'Tools', icon: Wrench },
    { to: '/rights', label: 'Rights', icon: Scale },
    adminSession
      ? { to: '/admin', label: 'Admin', icon: ShieldCheck }
      : { to: session ? '/portal' : '/login', label: session ? 'Portal' : 'Login', icon: LayoutDashboard },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141414] pb-20 lg:pb-0">
      {/* Floating 3-Column Pill Header */}
      <header className="fixed top-4 inset-x-0 z-50 px-4 sm:px-6 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          {/* Left Tilted Brand Pill */}
          <button
            type="button"
            onClick={handleBrandTap}
            className="pointer-events-auto ink-pill -rotate-3 hover:rotate-0 h-12 pl-2 pr-4 rounded-full inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <img
              src="/logo.jpg"
              alt="DebtStride - Legal Logo"
              className="w-8 h-8 rounded-full object-contain bg-white border border-[#141414]/20 shrink-0"
            />
            <span className="font-display font-extrabold text-sm sm:text-base lg:text-lg tracking-tight text-[#141414] whitespace-nowrap">
              DebtStride - Legal
            </span>
          </button>

          {/* Center Floating Nav Pill (PC / Tablet) */}
          <nav
            aria-label="Primary Navigation"
            className="pointer-events-auto hidden lg:flex items-center gap-1 ink-pill h-12 px-1.5 rounded-full"
          >
            {navLinks.map((link) => {
              const active = pathname === link.to;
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

          {/* Right Pill: Strictly Isolated Admin Console vs Client Portal vs Login */}
          <div className="pointer-events-auto ink-pill rotate-3 hover:rotate-0 h-12 p-1.5 rounded-full inline-flex items-center shrink-0">
            {adminSession ? (
              <Link
                to="/admin"
                className="btn-3d-dark h-9 px-4 text-xs"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#AADF37]" />
                <span>Admin Panel</span>
              </Link>
            ) : session ? (
              <Link
                to="/portal"
                className="btn-3d-blue h-9 px-4 text-xs"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span className="max-w-[130px] truncate">{session.name}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="btn-3d-blue h-9 px-5 text-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Page Content with generous clearance below floating header pills */}
      <main className="flex-1 pt-24">{children}</main>

      {/* Deckerj-Style Cobalt-Blue Rounded-Top Footer */}
      <footer className="bg-[#1f3dff] text-white rounded-t-[34px] sm:rounded-t-[44px] pt-14 sm:pt-20 pb-24 sm:pb-24 px-4 sm:px-6 lg:px-8 mt-10 overflow-hidden">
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
                { label: 'RBI Rights', to: '/rights', rot: '-rotate-1' },
                { label: 'About', to: '/about', rot: 'rotate-1' },
                { label: 'Contact', to: '/contact', rot: '-rotate-1' },
                { label: 'Privacy', to: '/privacy', rot: 'rotate-2' },
                { label: 'Terms', to: '/terms', rot: '-rotate-2' },
                { label: 'Disclaimer', to: '/disclaimer', rot: 'rotate-1' },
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
          <div className="py-4 sm:py-6 select-none overflow-hidden">
            <div className="font-display font-extrabold text-[8.8vw] sm:text-[7.4vw] lg:text-[6.2rem] leading-[0.95] tracking-[-0.045em] text-white flex justify-center sm:justify-start flex-wrap sm:flex-nowrap">
              {'DebtStride - Legal'.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className="inline-block transition-all duration-200 hover:text-[#AADF37] hover:-translate-y-2 hover:rotate-3 cursor-default"
                >
                  {ch === ' ' ? '\u00A0' : ch}
                </span>
              ))}
            </div>
          </div>

          {/* Regulatory Disclaimer + Colophon */}
          <div className="pt-6 border-t border-white/20 space-y-3 text-xs text-white/75">
            <p className="leading-relaxed">
              <strong className="text-white">Regulatory Disclaimer:</strong> DebtStride - Legal is an independent debt resolution and legal-tech consultancy. We are not a bank, NBFC, or RBI-registered lending institution, and we do not provide loans. One-Time Settlement (OTS) negatively impacts your credit/CIBIL score.
            </p>
            <p className="font-mono-num text-[11px] font-bold text-[#AADF37]">
              Author &amp; Managed by: Paras Kumar
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num text-[11px] text-white/80">
              <span>© {new Date().getFullYear()} DebtStride - Legal</span>
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#EF2583] fill-[#EF2583] animate-pulse" />
                Built for Indian borrowers · RBI 2026 aligned
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp Pill (Hidden inside Portal / Admin / Login to prevent UI overlap) */}
      {!isPortalOrAdminRoute && (
        <a
          href="https://wa.me/919263957364?text=Hello%20DebtStride%20-%20Legal%2C%20I%20need%20confidential%20help%20with%20loan%20settlement%20and%20recovery%20harassment."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { location: 'floating_pill' })}
          aria-label="Chat on WhatsApp"
          className="hidden lg:inline-flex fixed bottom-5 left-5 z-40 ink-pill -rotate-2 hover:rotate-0 items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-[#141414]"
        >
          <MessageCircle className="w-4 h-4 text-[#1aa451]" />
          WhatsApp Help
        </a>
      )}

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
