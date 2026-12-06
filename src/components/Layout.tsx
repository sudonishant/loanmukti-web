import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Menu,
  X,
  MessageCircle,
  UserCheck,
  Home,
  Wrench,
  Scale,
  LayoutDashboard,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userEmail: string | null;
}

export const Layout: React.FC<LayoutProps> = ({ children, userEmail }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/services', label: 'Plans', icon: ShieldCheck },
    { to: '/tools', label: 'Free Tools', icon: Wrench },
    { to: '/rights', label: 'RBI Rights', icon: Scale },
    { to: '/portal', label: 'Portal', icon: LayoutDashboard },
  ];

  const mobileDockLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/tools', label: 'Tools', icon: Wrench },
    { to: '/rights', label: 'Rights', icon: Scale },
    { to: '/portal', label: 'Portal', icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100 pb-16 lg:pb-0">
      {/* Deckerj-Style Obsidian Glass Header */}
      <header className="sticky top-0 z-40 bg-[#09090B]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-amber-300/10 border border-amber-300/30 flex items-center justify-center text-amber-300 group-hover:border-amber-300/70 transition">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white leading-none">
                  Loan<span className="text-amber-300">Mukti</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono-num uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  <span className="uiverse-pulse-dot" />
                  RBI 2026
                </span>
              </div>
              <span className="text-[10px] font-mono-num uppercase tracking-[0.18em] text-zinc-400 block mt-0.5">
                Legal-Tech · India
              </span>
            </div>
          </Link>

          {/* Desktop Command-Bar Nav */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-full p-1">
            {navLinks.map((link) => {
              const active = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                    active
                      ? 'bg-amber-300 text-zinc-950 font-bold shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              to={userEmail ? '/portal' : '/login'}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-zinc-200 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition"
            >
              <UserCheck className="w-3.5 h-3.5 text-amber-300" />
              {userEmail ? userEmail.split('@')[0] : 'Sign In'}
            </Link>
            <Link
              to="/tools"
              className="uiverse-glow-btn !py-2 !px-4 !text-xs"
            >
              Free Case Review
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-zinc-200 hover:bg-white/10 border border-white/10"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#111115] border-t border-white/10 px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  pathname === link.to
                    ? 'bg-amber-300 text-zinc-950 font-bold'
                    : 'text-zinc-200 hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full border border-white/15 text-zinc-200 text-sm font-semibold"
              >
                Sign In
              </Link>
              <a
                href="https://wa.me/919876543210?text=Hello%20LoanMukti%2C%20I%20need%20confidential%20help%20with%20loan%20settlement."
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-emerald-400 text-zinc-950 text-sm font-bold"
              >
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">{children}</main>

      {/* Deckerj-Style Dark Editorial Footer */}
      <footer className="bg-[#060608] text-zinc-400 pt-16 pb-12 px-4 sm:px-6 lg:px-8 border-t border-white/10 text-xs">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-3">
              <span className="text-2xl font-bold text-white block">
                Loan<span className="text-amber-300">Mukti</span>
              </span>
              <p className="text-zinc-400 leading-relaxed">
                India&apos;s legal-tech debt resolution &amp; anti-harassment workspace. Structured One-Time Settlement planning with full RBI Fair Practices alignment.
              </p>
              <div className="inline-flex items-center gap-2 font-mono-num text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">
                <span className="uiverse-pulse-dot" />
                SYSTEM: DPDP-2023 PROTECTED
              </div>
            </div>

            <div>
              <h4 className="text-xs font-mono-num uppercase tracking-wider text-zinc-200 mb-3">Platform</h4>
              <ul className="space-y-2">
                <li><Link to="/services" className="hover:text-amber-300 transition">Services &amp; Pricing</Link></li>
                <li><Link to="/tools" className="hover:text-amber-300 transition">Settlement Calculator</Link></li>
                <li><Link to="/tools" className="hover:text-amber-300 transition">RBI Complaint PDF</Link></li>
                <li><Link to="/tools" className="hover:text-amber-300 transition">CIBIL PDF Analyzer</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono-num uppercase tracking-wider text-zinc-200 mb-3">Borrower Support</h4>
              <ul className="space-y-2">
                <li><Link to="/rights" className="hover:text-amber-300 transition">2026 RBI Recovery Rules</Link></li>
                <li><Link to="/rights" className="hover:text-amber-300 transition">Anonymous Community Forum</Link></li>
                <li><Link to="/login" className="hover:text-amber-300 transition">Client Portal Sign In</Link></li>
                <li><Link to="/portal" className="hover:text-amber-300 transition">Track Case Status</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-mono-num uppercase tracking-wider text-zinc-200 mb-3">Security &amp; Compliance</h4>
              <ul className="space-y-2 text-zinc-400 font-mono-num text-[11px]">
                <li>DPDP Act 2023 Compliant</li>
                <li>PAN Auto-Masking Enabled</li>
                <li>Zero-Knowledge Browser PDFs</li>
                <li>Firebase Role-Based Isolation</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 space-y-3">
            <p className="leading-relaxed text-zinc-500">
              <strong className="text-zinc-300">Regulatory Disclaimer:</strong> LoanMukti is an independent debt resolution and legal-tech consultancy. We are not a bank, NBFC, or RBI-registered lending institution, and we do not provide loans. Loan settlement outcomes depend on individual lender policies; One-Time Settlement (OTS) negatively impacts your credit/CIBIL score.
            </p>
            <div className="flex flex-wrap justify-between gap-2 text-zinc-500 font-mono-num text-[11px]">
              <span>© {new Date().getFullYear()} LoanMukti Legal-Tech Consultancy.</span>
              <span>Built for India · Pan-India Legal Support</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Desktop Floating WhatsApp Support (Left Corner — Zero Overlap with AI Advisor) */}
      <a
        href="https://wa.me/919876543210?text=Hello%20LoanMukti%2C%20I%20need%20confidential%20help%20with%20loan%20settlement%20and%20recovery%20harassment."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="hidden lg:inline-flex fixed bottom-5 left-5 z-40 items-center gap-2 px-4 py-2.5 rounded-full bg-zinc-900/90 backdrop-blur-md hover:bg-zinc-800 text-zinc-100 font-semibold text-xs shadow-xl border border-white/15 hover:border-emerald-400/50 transition"
      >
        <MessageCircle className="w-4 h-4 text-emerald-400" />
        WhatsApp Support
      </a>

      {/* Dedicated Mobile Bottom App Navigation Dock (Phones Only) */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#09090B]/95 backdrop-blur-xl border-t border-white/10 px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {mobileDockLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition ${
                  active
                    ? 'bg-amber-300/15 text-amber-300 font-bold'
                    : 'text-zinc-400 hover:text-zinc-200'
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
