import React, { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { getSavedSession, saveSession, type AuthSession } from './lib/apiClient';

const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ToolsWorkspace = lazy(() => import('./components/ToolsWorkspace').then((m) => ({ default: m.ToolsWorkspace })));
const RightsForumPage = lazy(() => import('./pages/RightsForumPage').then((m) => ({ default: m.RightsForumPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const PortalPage = lazy(() => import('./pages/PortalPage').then((m) => ({ default: m.PortalPage })));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage })));
const AiDebtAdvisor = lazy(() => import('./components/AiDebtAdvisor').then((m) => ({ default: m.AiDebtAdvisor })));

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
      <Layout userEmail={session?.identifier || null} userRole={session?.role || null}>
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
              element={<LoginPage defaultRole="user" onLoginSuccess={handleLoginSuccess} />}
            />
            <Route
              path="/admin-login"
              element={<LoginPage defaultRole="admin" onLoginSuccess={handleLoginSuccess} />}
            />
            <Route
              path="/portal"
              element={<PortalPage session={session} onLogout={handleLogout} />}
            />
            <Route
              path="/admin"
              element={<AdminPortalPage session={session} onLogout={handleLogout} />}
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
