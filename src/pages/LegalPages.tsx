import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, Scale, Phone, Mail, MessageCircle, ArrowLeft, AlertTriangle } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

const LegalShell: React.FC<{
  badge: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ badge, title, subtitle, children }) => (
  <div className="bg-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 min-h-[75vh]">
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="tile-box p-6 sm:p-10 border-2 border-[#141414]">
        <span className="inline-block text-[11px] font-mono-num font-bold px-3 py-1 rounded-full bg-[#AADF37] border border-[#141414] mb-3">
          {badge}
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#141414]">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#6b6b66] mt-2">{subtitle}</p>
      </div>
      <div className="ink-card p-6 sm:p-10 space-y-6 text-sm text-[#141414] leading-relaxed">
        {children}
      </div>
    </div>
  </div>
);

export const PrivacyPage: React.FC = () => (
  <LegalShell
    badge="DPDP ACT 2023 COMPLIANT"
    title="Privacy Policy"
    subtitle="Last updated: December 2026 · Debt Relief Counsel (Author & Managed by Paras Kumar)"
  >
    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold flex items-center gap-2">
        <ShieldCheck className="w-5 h-5 text-[#1f3dff]" /> 1. Information We Collect
      </h2>
      <p className="text-[#6b6b66]">
        When you create an account or enroll a debt relief case on Debt Relief Counsel, we collect only the minimum information required to provide consultancy: your Full Name, Indian Mobile Number, Email Address, City, and self-reported loan summary.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">2. Zero-Knowledge Browser Tools &amp; PAN Masking</h2>
      <p className="text-[#6b6b66]">
        Our free CIBIL PDF Analyzer and RBI Ombudsman Complaint PDF Generator execute <strong>100% locally inside your browser</strong>. Your raw CIBIL PDF is never uploaded to our servers, and PAN numbers are automatically masked (e.g., <code>XXXXX1234F</code>) before any display or logging.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">3. Storage, Security &amp; Your Rights (DPDP Act 2023)</h2>
      <p className="text-[#6b6b66]">
        Account and case records are stored securely with strict owner-only access controls. Under India&apos;s Digital Personal Data Protection (DPDP) Act 2023, you may request access, correction, or deletion of your data at any time by emailing{' '}
        <a href="mailto:parascseai@gmail.com" className="text-[#1f3dff] font-semibold underline">
          parascseai@gmail.com
        </a>{' '}
        or contacting +91 92639 57364.
      </p>
    </section>
  </LegalShell>
);

export const TermsPage: React.FC = () => (
  <LegalShell
    badge="TERMS OF SERVICE"
    title="Terms & Conditions"
    subtitle="Effective: December 2026 · Debt Relief Counsel Legal-Tech Consultancy"
  >
    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold flex items-center gap-2">
        <FileText className="w-5 h-5 text-[#1f3dff]" /> 1. Nature of Services
      </h2>
      <p className="text-[#6b6b66]">
        Debt Relief Counsel is an independent debt resolution, anti-harassment documentation, and legal-tech consultancy managed by Paras Kumar. We are <strong>not</strong> a bank, NBFC, or RBI-registered lending institution, and we do not issue loans or credit.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">2. Borrower Responsibilities</h2>
      <p className="text-[#6b6b66]">
        You agree to provide accurate hardship and loan details. All One-Time Settlement (OTS) payments must be made directly to your lender&apos;s official account only after receiving an official written Settlement Letter on the lender&apos;s letterhead.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">3. No Guaranteed Waiver</h2>
      <p className="text-[#6b6b66]">
        Settlement percentages and timelines vary by bank/NBFC policy, overdue duration, and borrower hardship profile. Estimates shown in calculators are illustrative only.
      </p>
    </section>
  </LegalShell>
);

export const DisclaimerPage: React.FC = () => (
  <LegalShell
    badge="REGULATORY DISCLAIMER"
    title="Legal & CIBIL Disclaimer"
    subtitle="Important disclosures for Indian borrowers"
  >
    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold flex items-center gap-2">
        <Scale className="w-5 h-5 text-[#1f3dff]" /> 1. Non-Lending Disclosure
      </h2>
      <p className="text-[#6b6b66]">
        Debt Relief Counsel does not provide personal loans, business loans, or debt consolidation loans. Our role is strictly limited to borrower education, RBI Fair Practices documentation, and structured settlement guidance.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">2. Credit / CIBIL Score Impact</h2>
      <p className="text-[#6b6b66]">
        Opting for a One-Time Settlement (OTS) marks your loan account as <strong>&ldquo;Settled&rdquo;</strong> rather than &ldquo;Closed&rdquo; on credit bureaus (CIBIL, Experian, Equifax), which negatively impacts your credit score. Settlement is intended for borrowers experiencing genuine financial hardship.
      </p>
    </section>

    <section className="space-y-2">
      <h2 className="font-display text-xl font-bold">3. Governance</h2>
      <p className="text-[#6b6b66]">
        Author &amp; Managed by: <strong>Paras Kumar</strong>. For compliance queries, reach out via{' '}
        <Link to="/contact" className="text-[#1f3dff] font-semibold underline">
          Contact Us
        </Link>
        .
      </p>
    </section>
  </LegalShell>
);

export const AboutPage: React.FC = () => (
  <LegalShell
    badge="ABOUT DEBT RELIEF COUNSEL"
    title="Empowering Indian Borrowers Legally"
    subtitle="Author & Managed by Paras Kumar · Pan-India Legal-Tech Support"
  >
    <p className="text-[#6b6b66]">
      Debt Relief Counsel was built to give distressed Indian borrowers clear, honest tools against unlawful recovery agent harassment and overwhelming unsecured debt traps.
    </p>
    <p className="text-[#6b6b66]">
      Unlike predatory agents who make fake promises, we provide free browser-based RBI Ombudsman complaint generators, CIBIL PDF analyzers, transparent OTS planning, and direct guidance aligned with RBI Fair Practices Guidelines.
    </p>
    <div className="pt-2 flex flex-wrap gap-3">
      <Link to="/tools" className="btn-3d-blue px-5 py-2.5 text-xs">
        Explore Free Legal-Tech Tools
      </Link>
      <Link to="/contact" className="btn-3d-light px-5 py-2.5 text-xs">
        Contact Paras Kumar
      </Link>
    </div>
  </LegalShell>
);

export const ContactPage: React.FC = () => (
  <LegalShell
    badge="CONTACT & SUPPORT"
    title="Reach Debt Relief Counsel Support"
    subtitle="Confidential debt resolution & grievance desk · Managed by Paras Kumar"
  >
    <div className="grid sm:grid-cols-3 gap-4">
      <a
        href="https://wa.me/919263957364?text=Hello%20Debt%20Relief%20Counsel%2C%20I%20need%20confidential%20help%20with%20loan%20settlement%20and%20recovery%20harassment."
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('whatsapp_click', { location: 'contact_page' })}
        className="ink-card p-5 space-y-2 hover:bg-[#e9f8d0]/40"
      >
        <MessageCircle className="w-6 h-6 text-[#1aa451]" />
        <h2 className="font-display font-bold text-base">WhatsApp Help</h2>
        <p className="text-xs font-mono-num text-[#1f3dff] font-bold">+91 92639 57364</p>
      </a>

      <a href="tel:+919263957364" className="ink-card p-5 space-y-2">
        <Phone className="w-6 h-6 text-[#1f3dff]" />
        <h2 className="font-display font-bold text-base">Phone Desk</h2>
        <p className="text-xs font-mono-num text-[#141414] font-bold">+91 92639 57364</p>
      </a>

      <a href="mailto:parascseai@gmail.com" className="ink-card p-5 space-y-2">
        <Mail className="w-6 h-6 text-[#1f3dff]" />
        <h2 className="font-display font-bold text-base">Email &amp; Grievance</h2>
        <p className="text-xs font-mono-num text-[#141414] font-bold">parascseai@gmail.com</p>
      </a>
    </div>
    <p className="text-xs text-[#6b6b66]">
      Support Hours: Monday – Saturday, 9:00 AM – 7:00 PM IST. Author &amp; Managed by <strong>Paras Kumar</strong>.
    </p>
  </LegalShell>
);

export const NotFoundPage: React.FC = () => (
  <div className="min-h-[70vh] flex items-center justify-center bg-white px-4 py-16">
    <div className="max-w-md w-full text-center ink-card p-8 sm:p-10 space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-[#ffd0e1] border-2 border-[#141414] flex items-center justify-center mx-auto text-[#141414]">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <span className="font-mono-num text-xs font-bold px-3 py-1 rounded-full bg-[#f2f2f0] border border-[#141414]">
        ERROR 404
      </span>
      <h1 className="font-display text-3xl font-extrabold text-[#141414]">
        Page Not Found
      </h1>
      <p className="text-sm text-[#6b6b66]">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="btn-3d-blue px-6 py-3 text-sm w-full">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </Link>
    </div>
  </div>
);
