import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import {
  getSavedSession,
  saveSession,
  getSavedAdminSession,
  saveAdminSession,
  SESSION_KEY,
  ADMIN_SESSION_KEY,
  type AuthSession,
} from './lib/session';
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
    title: 'DebtStride - Legal — Loan Settlement India, Anti-Harassment Shield & OTS Relief',
    description:
      'DebtStride - Legal is India trusted debt resolution & anti-harassment platform. Stop recovery calls under RBI rules, settle credit cards & personal loans via OTS, and use free CIBIL & RBI tools.',
  },
  '/services': {
    title: 'Debt Settlement & Anti-Harassment Plans India | DebtStride - Legal Services',
    description:
      'Compare DebtStride - Legal plans for credit card settlement, personal loan OTS negotiation, instant loan app harassment protection, and RBI Ombudsman escalation across India.',
  },
  '/tools': {
    title: 'Free CIBIL Analyzer, OTS Calculator & RBI Complaint PDF | DebtStride - Legal Tools',
    description:
      'Free browser-based legal-tech tools by DebtStride - Legal: calculate One-Time Settlement (OTS) relief, generate official RBI Ombudsman complaint PDFs, and audit CIBIL PDFs with PAN masking.',
  },
  '/rights': {
    title: '2026 RBI Recovery Agent Rules, 8 AM–7 PM Law & Borrower Rights | DebtStride - Legal',
    description:
      'Know your legal rights against loan recovery agent harassment in India: RBI 8 AM–7 PM calling window, IIBF certificate requirement, Section 138 guidance, and Lok Adalat settlement.',
  },
  '/privacy': {
    title: 'Privacy Policy (DPDP Act 2023) — DebtStride - Legal',
    description: 'How DebtStride - Legal protects your PAN, CIBIL PDFs, and personal data under India DPDP Act 2023.',
  },
  '/terms': {
    title: 'Terms & Conditions — DebtStride - Legal',
    description: 'Terms of service for DebtStride - Legal debt resolution and legal-tech consultancy.',
  },
  '/disclaimer': {
    title: 'Legal & CIBIL Disclaimer — DebtStride - Legal',
    description: 'Non-lending regulatory disclosure and One-Time Settlement CIBIL score impact notice.',
  },
  '/about': {
    title: 'About DebtStride - Legal — Managed by Paras Kumar',
    description: 'Learn about DebtStride - Legal, India legal-tech platform for debt resolution and anti-harassment protection.',
  },
  '/contact': {
    title: 'Contact & Grievance Desk — DebtStride - Legal',
    description: 'Reach DebtStride - Legal support on WhatsApp (+91 92639 57364) or email (parascseai@gmail.com).',
  },
  '/login': {
    title: 'OTP Login — DebtStride - Legal Borrower Portal',
    description: 'Sign in with Email OTP to access your private DebtStride - Legal borrower portal.',
    noindex: true,
  },
  '/portal': {
    title: 'My Case Portal — DebtStride - Legal',
    description: 'Track your 6-stage settlement timeline, counselor chat, and DPDP 2023 security controls.',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Portal — DebtStride - Legal',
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
      title: '404 Page Not Found — DebtStride - Legal',
      description: 'Requested page could not be found on DebtStride - Legal.',
      noindex: true,
    };
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://loanmukti.neeshant.in';
    const pageUrl = `${origin}${pathname}`;

    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', pageUrl);
    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', pageUrl);
    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);
    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.description);
    const twTitleEl = document.querySelector('meta[name="twitter:title"]');
    if (twTitleEl) twTitleEl.setAttribute('content', meta.title);
    const twDescEl = document.querySelector('meta[name="twitter:description"]');
    if (twDescEl) twDescEl.setAttribute('content', meta.description);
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
  const [adminSession, setAdminSession] = useState<AuthSession | null>(() => getSavedAdminSession());

  useEffect(() => {
    const syncStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY || e.key === null) {
        setSession(getSavedSession());
      }
      if (e.key === ADMIN_SESSION_KEY || e.key === null) {
        setAdminSession(getSavedAdminSession());
      }
    };
    window.addEventListener('storage', syncStorage);
    return () => window.removeEventListener('storage', syncStorage);
  }, []);

  useEffect(() => {
    if (!session) return;
    const ping = () => {
      void import('./lib/apiClient').then((m) => m.pingAccountActivity(session, true));
    };
    ping();
    const id = window.setInterval(ping, 120_000);
    return () => window.clearInterval(id);
  }, [session]);

  const handleLoginSuccess = (newSession: AuthSession) => {
    saveSession(newSession);
    setSession(newSession);
    setAdminSession(null);
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    void import('./lib/apiClient').then((m) => m.signOutClientAuthOnly());
  };

  const handleAdminLoginSuccess = (newAdminSession: AuthSession) => {
    saveAdminSession(newAdminSession);
    setAdminSession(newAdminSession);
    // Auto-logout any active Client Portal session when logging into Admin Portal
    saveSession(null);
    setSession(null);
    void import('./lib/apiClient').then((m) => m.signOutClientAuthOnly());
  };

  const handleAdminLogout = () => {
    saveAdminSession(null);
    setAdminSession(null);
  };

  return (
    <BrowserRouter>
      <RouteSeoAndAnalytics />
      <Layout session={session} adminSession={adminSession}>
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
              element={
                <LoginPage
                  onLoginSuccess={handleLoginSuccess}
                  activeSession={session}
                  activeAdminSession={adminSession}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/portal"
              element={
                <PortalPage
                  session={session}
                  adminSession={adminSession}
                  onAdminLogout={handleAdminLogout}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/admin"
              element={
                <AdminPortalPage
                  session={adminSession}
                  clientSession={session}
                  onLoginSuccess={handleAdminLoginSuccess}
                  onLogout={handleAdminLogout}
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
