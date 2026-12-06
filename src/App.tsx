import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { getSavedSession, saveSession, type AuthSession } from './lib/session';
import { initAnalytics, trackPageView } from './lib/analytics';

const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ToolsWorkspace = lazy(() => import('./components/ToolsWorkspace').then((m) => ({ default: m.ToolsWorkspace })));
const RightsForumPage = lazy(() => import('./pages/RightsForumPage').then((m) => ({ default: m.RightsForumPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const PortalPage = lazy(() => import('./pages/PortalPage').then((m) => ({ default: m.PortalPage })));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage })));
const AiDebtAdvisor = lazy(() => import('./components/AiDebtAdvisor').then((m) => ({ default: m.AiDebtAdvisor })));

const PrivacyPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.TermsPage })));
const DisclaimerPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.DisclaimerPage })));
const ContactPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.ContactPage })));
const AboutPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.AboutPage })));
const NotFoundPage = lazy(() => import('./pages/LegalPages').then((m) => ({ default: m.NotFoundPage })));

const ROUTE_META: Record<string, { title: string; description: string; noindex?: boolean }> = {
  '/': {
    title: 'LoanMukti — Get Relief From Harassment & Settle Debt Legally',
    description:
      'RBI-aligned One-Time Settlement (OTS), recovery agent harassment shield, and free CIBIL & RBI complaint tools across India.',
  },
  '/services': {
    title: 'Services & Plans — LoanMukti Debt Resolution',
    description:
      'Transparent debt relief, anti-harassment shield, and OTS negotiation plans for personal loans, credit cards, and loan apps.',
  },
  '/tools': {
    title: 'Free Legal-Tech Tools — CIBIL Analyzer & RBI Complaint PDF | LoanMukti',
    description:
      'Calculate your OTS settlement savings, draft an RBI Ombudsman complaint PDF, and analyze your CIBIL report privately in your browser.',
  },
  '/rights': {
    title: '2026 RBI Recovery Rights & Community Forum | LoanMukti',
    description:
      'Know your legal rights against recovery agent harassment (8 AM–7 PM rule, IIBF verification, RBI Ombudsman escalation).',
  },
  '/privacy': {
    title: 'Privacy Policy (DPDP Act 2023) — LoanMukti',
    description: 'How LoanMukti protects your PAN, CIBIL PDFs, and personal data under India DPDP Act 2023.',
  },
  '/terms': {
    title: 'Terms & Conditions — LoanMukti',
    description: 'Terms of service for LoanMukti debt resolution and legal-tech consultancy.',
  },
  '/disclaimer': {
    title: 'Legal & CIBIL Disclaimer — LoanMukti',
    description: 'Non-lending regulatory disclosure and One-Time Settlement CIBIL score impact notice.',
  },
  '/about': {
    title: 'About LoanMukti — Managed by Paras Kumar',
    description: 'Learn about LoanMukti, India legal-tech platform for debt resolution and anti-harassment protection.',
  },
  '/contact': {
    title: 'Contact & Grievance Desk — LoanMukti',
    description: 'Reach LoanMukti support on WhatsApp (+91 92639 57364) or email (parascseai@gmail.com).',
  },
  '/login': {
    title: 'OTP Login — LoanMukti Borrower Portal',
    description: 'Sign in with Email OTP to access your private LoanMukti borrower portal.',
    noindex: true,
  },
  '/portal': {
    title: 'My Case Portal — LoanMukti',
    description: 'Track your 6-stage settlement timeline, counselor chat, and DPDP 2023 security controls.',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Portal — LoanMukti',
    description: 'Restricted admin case management.',
    noindex: true,
  },
};

const RouteSeoAndAnalytics: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[pathname] || {
      title: '404 Page Not Found — LoanMukti',
      description: 'Requested page could not be found on LoanMukti.',
      noindex: true,
    };
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', `https://loanmukti.neeshant.in${pathname}`);
    const robotsEl = document.querySelector('meta[name="robots"]');
    if (robotsEl) {
      robotsEl.setAttribute('content', meta.noindex ? 'noindex, nofollow' : 'index, follow');
    }
    trackPageView(pathname, meta.title);
  }, [pathname]);

  return null;
};

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => getSavedSession());

  const handleLoginSuccess = (newSession: AuthSession) => {
    saveSession(newSession);
    setSession(newSession);
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
  };

  return (
    <BrowserRouter>
      <RouteSeoAndAnalytics />
      <Layout session={session}>
        <Suspense
          fallback={
            <div className="min-h-[60vh] flex items-center justify-center text-[#141414] text-sm font-mono-num">
              Loading...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/tools" element={<ToolsWorkspace />} />
            <Route path="/rights" element={<RightsForumPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/disclaimer" element={<DisclaimerPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route
              path="/login"
              element={<LoginPage onLoginSuccess={handleLoginSuccess} />}
            />
            <Route
              path="/portal"
              element={<PortalPage session={session} onLogout={handleLogout} />}
            />
            <Route
              path="/admin"
              element={
                <AdminPortalPage
                  session={session}
                  onLoginSuccess={handleLoginSuccess}
                  onLogout={handleLogout}
                />
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <Suspense fallback={null}>
          <AiDebtAdvisor />
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
