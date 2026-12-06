import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { getSavedSession, saveSession, type AuthSession } from './lib/session';

const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ToolsWorkspace = lazy(() => import('./components/ToolsWorkspace').then((m) => ({ default: m.ToolsWorkspace })));
const RightsForumPage = lazy(() => import('./pages/RightsForumPage').then((m) => ({ default: m.RightsForumPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const PortalPage = lazy(() => import('./pages/PortalPage').then((m) => ({ default: m.PortalPage })));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage })));
const AiDebtAdvisor = lazy(() => import('./components/AiDebtAdvisor').then((m) => ({ default: m.AiDebtAdvisor })));

const ROUTE_META: Record<string, { title: string; description: string }> = {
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
  '/login': {
    title: 'OTP Login — LoanMukti Borrower Portal',
    description:
      'Verify with your Indian mobile number (+91) OTP and email to access your private LoanMukti borrower portal.',
  },
  '/portal': {
    title: 'My Case Portal — LoanMukti',
    description:
      'Track your 6-stage settlement timeline, counselor chat, OTS savings vault, and DPDP 2023 security controls.',
  },
};

const RouteSeo: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = ROUTE_META[pathname] || ROUTE_META['/'];
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', `https://loanmukti.neeshant.in${pathname}`);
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
      <RouteSeo />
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <Suspense fallback={null}>
          <AiDebtAdvisor />
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
