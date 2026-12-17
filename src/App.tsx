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
    title: 'Debt Relief Counsel — Loan Settlement India, Anti-Harassment Shield & OTS Relief',
    description:
      'Debt Relief Counsel is India trusted debt resolution & anti-harassment platform. Stop recovery calls under RBI rules, settle credit cards & personal loans via OTS, and use free CIBIL & RBI tools.',
  },
  '/services': {
    title: 'Debt Settlement & Anti-Harassment Plans India | Debt Relief Counsel Services',
    description:
      'Compare Debt Relief Counsel plans for credit card settlement, personal loan OTS negotiation, instant loan app harassment protection, and RBI Ombudsman escalation across India.',
  },
  '/tools': {
    title: 'Free CIBIL Analyzer, OTS Calculator & RBI Complaint PDF | Debt Relief Counsel Tools',
    description:
      'Free browser-based legal-tech tools by Debt Relief Counsel: calculate One-Time Settlement (OTS) relief, generate official RBI Ombudsman complaint PDFs, and audit CIBIL PDFs with PAN masking.',
  },
  '/rights': {
    title: '2026 RBI Recovery Agent Rules, 8 AM–7 PM Law & Borrower Rights | Debt Relief Counsel',
    description:
      'Know your legal rights against loan recovery agent harassment in India: RBI 8 AM–7 PM calling window, IIBF certificate requirement, Section 138 guidance, and Lok Adalat settlement.',
  },
  '/privacy': {
    title: 'Privacy Policy (DPDP Act 2023) — Debt Relief Counsel',
    description: 'How Debt Relief Counsel protects your PAN, CIBIL PDFs, and personal data under India DPDP Act 2023.',
  },
  '/terms': {
    title: 'Terms & Conditions — Debt Relief Counsel',
    description: 'Terms of service for Debt Relief Counsel debt resolution and legal-tech consultancy.',
  },
  '/disclaimer': {
    title: 'Legal & CIBIL Disclaimer — Debt Relief Counsel',
    description: 'Non-lending regulatory disclosure and One-Time Settlement CIBIL score impact notice.',
  },
  '/about': {
    title: 'About Debt Relief Counsel — Managed by Paras Kumar',
    description: 'Learn about Debt Relief Counsel, India legal-tech platform for debt resolution and anti-harassment protection.',
  },
  '/contact': {
    title: 'Contact & Grievance Desk — Debt Relief Counsel',
    description: 'Reach Debt Relief Counsel support on WhatsApp (+91 92639 57364) or email (parascseai@gmail.com).',
  },
  '/login': {
    title: 'OTP Login — Debt Relief Counsel Borrower Portal',
    description: 'Sign in with Email OTP to access your private Debt Relief Counsel borrower portal.',
    noindex: true,
  },
  '/portal': {
    title: 'My Case Portal — Debt Relief Counsel',
    description: 'Track your 6-stage settlement timeline, counselor chat, and DPDP 2023 security controls.',
    noindex: true,
  },
  '/admin': {
    title: 'Admin Portal — Debt Relief Counsel',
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
      title: '404 Page Not Found — Debt Relief Counsel',
      description: 'Requested page could not be found on Debt Relief Counsel.',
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
