export interface AuthSession {
  uid?: string;
  identifier: string;
  phone?: string;
  email?: string;
  city?: string;
  approxDebt?: number;
  loanTypes?: string;
  harassmentActive?: boolean;
  name: string;
  role: 'user' | 'admin';
  token: string;
  provider?: 'firebase-phone' | 'otp-api';
}

export const SESSION_KEY = 'lm_auth_session_v1';
export const ADMIN_SESSION_KEY = 'lm_admin_session_v1';

export function getSavedSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    // Never allow an admin token/session to leak into Client Portal state
    if (parsed.role !== 'user') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  const normalized: AuthSession = { ...session, role: 'user' };
  localStorage.setItem(SESSION_KEY, JSON.stringify(normalized));
  // Strict isolation: signing into Client Portal logs out any active Admin session
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

export function getSavedAdminSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return parsed.role === 'admin' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveAdminSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    return;
  }
  const normalized: AuthSession = { ...session, role: 'admin' };
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(normalized));
  // Auto-logout Client Portal whenever Admin Portal logs in so sessions never overlap
  localStorage.removeItem(SESSION_KEY);
}
