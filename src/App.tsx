import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ToolsWorkspace } from './components/ToolsWorkspace';
import { RightsForumPage } from './pages/RightsForumPage';
import { LoginPage } from './pages/LoginPage';
import { PortalPage } from './pages/PortalPage';
import { AiDebtAdvisor } from './components/AiDebtAdvisor';

export default function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  return (
    <BrowserRouter>
      <Layout userEmail={userEmail}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/tools" element={<ToolsWorkspace />} />
          <Route path="/rights" element={<RightsForumPage />} />
          <Route
            path="/login"
            element={<LoginPage onLoginSuccess={(email) => setUserEmail(email)} />}
          />
          <Route
            path="/portal"
            element={<PortalPage userEmail={userEmail} onLogout={() => setUserEmail(null)} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AiDebtAdvisor />
      </Layout>
    </BrowserRouter>
  );
}
