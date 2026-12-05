import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Menu, X, MessageCircle, UserCheck } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  userEmail: string | null;
}

export const Layout: React.FC<LayoutProps> = ({ children, userEmail }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/services', label: 'Services & Plans' },
    { to: '/tools', label: 'Free Tools' },
    { to: '/rights', label: 'RBI Rights & Forum' },
    { to: '/portal', label: 'Client Portal' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6EFE2] text-[#110503]">
      {/* Commercial Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#5B170E]/95 backdrop-blur-xl border-b border-[#D5B98C]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#E8E7B0]/15 border border-[#D5B98C]/50 flex items-center justify-center text-[#E8E7B0]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-bold font-editorial tracking-tight text-[#F6EFE2] block leading-none">
                Loan<span className="text-[#E8E7B0] italic">Mukti</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#D5B98C]">
                Legal-Tech India
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                    active
                      ? 'bg-[#E8E7B0]/15 text-[#E8E7B0] font-semibold'
                      : 'text-[#E7DCC9] hover:text-[#F6EFE2] hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            <Link
              to={userEmail ? '/portal' : '/login'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[#F6EFE2] hover:bg-white/10 border border-[#D5B98C]/40 transition"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#E8E7B0]" />
              {userEmail ? userEmail.split('@')[0] : 'Sign In'}
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-xs sm:text-sm transition shadow-sm"
            >
              Free Case Review
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-xl text-[#F6EFE2] hover:bg-white/10"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#3D100A] border-t border-[#D5B98C]/20 px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-medium ${
                  pathname === link.to ? 'bg-[#E8E7B0] text-[#110503] font-bold' : 'text-[#F6EFE2]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full border border-[#D5B98C]/40 text-[#F6EFE2] text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/tools"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-[#E8E7B0] text-[#110503] text-sm font-bold"
              >
                Free Tools
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Content */}
      <main className="flex-1">{children}</main>

      {/* Commercial Multi-Column Footer */}
      <footer className="bg-[#110503] text-[#D5B98C]/80 pt-16 pb-10 px-4 sm:px-6 lg:px-8 border-t border-[#D5B98C]/20 text-xs">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#D5B98C]/15">
            <div className="space-y-3">
              <span className="text-2xl font-bold font-editorial text-[#F6EFE2] block">
                Loan<span className="text-[#E8E7B0] italic">Mukti</span>
              </span>
              <p className="text-[#D5B98C]/75 leading-relaxed">
                India&apos;s legal-tech debt resolution &amp; anti-harassment platform. Structured One-Time Settlement planning with full RBI Fair Practices alignment.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#F6EFE2] mb-3 font-sans">Platform</h4>
              <ul className="space-y-2">
                <li><Link to="/services" className="hover:text-[#E8E7B0]">Services &amp; Pricing</Link></li>
                <li><Link to="/tools" className="hover:text-[#E8E7B0]">Settlement Calculator</Link></li>
                <li><Link to="/tools" className="hover:text-[#E8E7B0]">RBI Complaint PDF</Link></li>
                <li><Link to="/tools" className="hover:text-[#E8E7B0]">CIBIL PDF Analyzer</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#F6EFE2] mb-3 font-sans">Borrower Support</h4>
              <ul className="space-y-2">
                <li><Link to="/rights" className="hover:text-[#E8E7B0]">2026 RBI Recovery Rules</Link></li>
                <li><Link to="/rights" className="hover:text-[#E8E7B0]">Anonymous Community Forum</Link></li>
                <li><Link to="/login" className="hover:text-[#E8E7B0]">Client Portal Sign In</Link></li>
                <li><Link to="/portal" className="hover:text-[#E8E7B0]">Track Case Status</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#F6EFE2] mb-3 font-sans">Security &amp; Compliance</h4>
              <ul className="space-y-2 text-[#D5B98C]/75">
                <li>DPDP Act 2023 Compliant</li>
                <li>PAN Auto-Masking Enabled</li>
                <li>Zero-Knowledge Browser PDFs</li>
                <li>Firebase Role-Based Isolation</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 space-y-3">
            <p className="leading-relaxed text-[#D5B98C]/60">
              <strong>Regulatory Disclaimer:</strong> LoanMukti is an independent debt resolution and legal-tech consultancy. We are not a bank, NBFC, or RBI-registered lending institution, and we do not provide loans. Loan settlement outcomes depend on individual lender policies; One-Time Settlement (OTS) negatively impacts your credit/CIBIL score.
            </p>
            <div className="flex flex-wrap justify-between gap-2 text-[#D5B98C]/50">
              <span>© {new Date().getFullYear()} LoanMukti Legal-Tech Consultancy. All rights reserved.</span>
              <span>Built for India · Pan-India Legal Support</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Click-to-WhatsApp Button */}
      <a
        href="https://wa.me/919876543210?text=Hello%20LoanMukti%2C%20I%20need%20confidential%20help%20with%20loan%20settlement%20and%20recovery%20harassment."
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#E8E7B0] hover:bg-[#D5B98C] text-[#110503] font-bold text-xs shadow-xl shadow-black/40 border border-[#BD9567] transition"
      >
        <MessageCircle className="w-4 h-4 text-[#5B170E]" />
        WhatsApp Support
      </a>
    </div>
  );
};
